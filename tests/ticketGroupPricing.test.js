const { PrismaClient } = require('../generated/prisma');

jest.mock('../generated/prisma', () => {
  const mockPrisma = {
    event: {
      findFirst: jest.fn()
    },
    ticketGroup: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn()
    },
    ticket: {
      findMany: jest.fn(),
      count: jest.fn()
    },
    $transaction: jest.fn(),
    $disconnect: jest.fn()
  };

  return {
    PrismaClient: jest.fn(() => mockPrisma)
  };
});

const ticketService = require('../services/ticketService');

describe('Ticket group tiered pricing', () => {
  const silenceExpectedConsoleError = () => (
    jest.spyOn(console, 'error').mockImplementation(() => {})
  );

  let mockPrisma;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma = new PrismaClient();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('resolveTicketGroupPricing uses the active tier price for the current datetime', () => {
    const result = ticketService.resolveTicketGroupPricing({
      defaultPrice: '100.00',
      pricingTiers: [
        {
          id: 1,
          name: 'Tier One',
          start_at: new Date('2026-05-08T15:00:00Z'),
          end_at: new Date('2026-05-10T16:00:00Z'),
          price: '80.00'
        },
        {
          id: 2,
          name: 'Tier Two',
          start_at: new Date('2026-05-10T16:00:00Z'),
          end_at: new Date('2026-05-12T16:00:00Z'),
          price: '90.00'
        }
      ],
      referenceDate: new Date('2026-05-09T12:00:00Z')
    });

    expect(result.defaultPrice).toBe(100);
    expect(result.activePrice).toBe(80);
    expect(result.activePricingTier).toEqual(expect.objectContaining({
      name: 'Tier One',
      price: 80
    }));
  });

  test('resolveTicketGroupPricing falls back to the default group price when no tier is active', () => {
    const result = ticketService.resolveTicketGroupPricing({
      defaultPrice: '120.00',
      pricingTiers: [
        {
          id: 1,
          name: 'Early Bird',
          start_at: new Date('2026-05-08T15:00:00Z'),
          end_at: new Date('2026-05-10T16:00:00Z'),
          price: '95.00'
        }
      ],
      referenceDate: new Date('2026-05-11T12:00:00Z')
    });

    expect(result.activePrice).toBe(120);
    expect(result.activePricingTier).toBeNull();
  });

  test('resolveTicketGroupPricing keeps period batches start-inclusive and end-exclusive', () => {
    const pricingTiers = [
      {
        id: 1,
        position: 0,
        type: 'period',
        name: 'Period 1',
        start_at: new Date('2026-05-08T15:00:00Z'),
        end_at: new Date('2026-05-10T16:00:00Z'),
        price: '80.00'
      },
      {
        id: 2,
        position: 1,
        type: 'period',
        name: 'Period 2',
        start_at: new Date('2026-05-10T16:00:00Z'),
        end_at: new Date('2026-05-12T16:00:00Z'),
        price: '90.00'
      }
    ];

    const atFirstStart = ticketService.resolveTicketGroupPricing({
      defaultPrice: 100,
      pricingTiers,
      referenceDate: new Date('2026-05-08T15:00:00Z')
    });
    const atSharedBoundary = ticketService.resolveTicketGroupPricing({
      defaultPrice: 100,
      pricingTiers,
      referenceDate: new Date('2026-05-10T16:00:00Z')
    });
    const atLastEnd = ticketService.resolveTicketGroupPricing({
      defaultPrice: 100,
      pricingTiers,
      referenceDate: new Date('2026-05-12T16:00:00Z')
    });

    expect(atFirstStart.activePricingTier.name).toBe('Period 1');
    expect(atFirstStart.activePrice).toBe(80);
    expect(atSharedBoundary.activePricingTier.name).toBe('Period 2');
    expect(atSharedBoundary.activePrice).toBe(90);
    expect(atLastEnd.activePricingTier).toBeNull();
    expect(atLastEnd.activePrice).toBe(100);
  });

  test('resolveTicketGroupPricing ignores sold count when batches are period-controlled', () => {
    const result = ticketService.resolveTicketGroupPricing({
      defaultPrice: 100,
      pricingTiers: [
        {
          id: 1,
          position: 0,
          type: 'period',
          name: 'Current period',
          start_at: new Date('2026-05-08T15:00:00Z'),
          end_at: new Date('2026-05-10T16:00:00Z'),
          price: 80
        }
      ],
      referenceDate: new Date('2026-05-09T12:00:00Z'),
      soldCount: 999
    });

    expect(result.activePricingTier.name).toBe('Current period');
    expect(result.activePrice).toBe(80);
  });

  test('resolveTicketGroupPricing advances quantity batches in registration order', () => {
    const pricingTiers = [
      { id: 20, position: 1, type: 'quantity', name: 'Batch 2', quantity: 25, price: '70.00' },
      { id: 10, position: 0, type: 'quantity', name: 'Batch 1', quantity: 25, price: '50.00' }
    ];

    const firstBatch = ticketService.resolveTicketGroupPricing({
      defaultPrice: '100.00',
      pricingTiers,
      soldCount: 24
    });
    const secondBatch = ticketService.resolveTicketGroupPricing({
      defaultPrice: '100.00',
      pricingTiers,
      soldCount: 25
    });

    expect(firstBatch.activePrice).toBe(50);
    expect(firstBatch.activePricingTier.name).toBe('Batch 1');
    expect(secondBatch.activePrice).toBe(70);
    expect(secondBatch.activePricingTier.name).toBe('Batch 2');
  });

  test('resolveTicketGroupPricing falls back after all quantity batches are sold', () => {
    const result = ticketService.resolveTicketGroupPricing({
      defaultPrice: '100.00',
      pricingTiers: [
        { id: 1, position: 0, type: 'quantity', name: 'Only batch', quantity: 25, price: '50.00' }
      ],
      soldCount: 25
    });

    expect(result.activePrice).toBe(100);
    expect(result.activePricingTier).toBeNull();
  });

  test.each([
    [0, 'Batch 1', 50],
    [24, 'Batch 1', 50],
    [25, 'Batch 2', 70],
    [49, 'Batch 2', 70],
    [50, null, 100]
  ])('resolveTicketGroupPricing maps sold count %i to the expected quantity batch', (soldCount, expectedBatch, expectedPrice) => {
    const result = ticketService.resolveTicketGroupPricing({
      defaultPrice: 100,
      pricingTiers: [
        { id: 1, position: 0, type: 'quantity', name: 'Batch 1', quantity: 25, price: 50 },
        { id: 2, position: 1, type: 'quantity', name: 'Batch 2', quantity: 25, price: 70 }
      ],
      soldCount
    });

    expect(result.activePricingTier?.name || null).toBe(expectedBatch);
    expect(result.activePrice).toBe(expectedPrice);
  });

  test('updateTicketGroup rejects overlapping pricing tiers', async () => {
    const consoleErrorSpy = silenceExpectedConsoleError();

    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26 });

    await expect(ticketService.updateTicketGroup(26, 9, {
      checkoutUrl: '',
      productId: null,
      color: '#94a3b8',
      pricingTiers: [
        {
          name: 'Tier One',
          startDateTime: '2026-05-08T15:00:00.000Z',
          endDateTime: '2026-05-10T16:00:00.000Z',
          price: 80
        },
        {
          name: 'Tier Two',
          startDateTime: '2026-05-10T15:59:00.000Z',
          endDateTime: '2026-05-12T16:00:00.000Z',
          price: 90
        }
      ]
    }, 'user-1')).rejects.toThrow("cannot overlap");

    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error updating ticket group:',
      expect.any(Error)
    );
  });

  test('updateTicketGroup persists the active state', async () => {
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26 });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26 });
    mockPrisma.ticketGroup.update.mockResolvedValue({ id: 9, active: false, pricingTiers: [] });

    const updatedGroup = await ticketService.updateTicketGroup(26, 9, {
      active: false,
      pricingTiers: []
    }, 'user-1');

    expect(mockPrisma.ticketGroup.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ active: false })
    }));
    expect(updatedGroup.active).toBe(false);
  });

  test.each(['', '   '])('updateTicketGroup rejects a missing batch name (%p)', async (name) => {
    const consoleErrorSpy = silenceExpectedConsoleError();
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Yellow' });

    await expect(ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        { name, type: 'quantity', quantity: 1, price: 50 }
      ]
    }, 'user-1')).rejects.toThrow('must have a name');

    expect(mockPrisma.ticket.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test('updateTicketGroup accepts adjacent pricing tiers without intersection', async () => {
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26 });
    mockPrisma.ticketGroup.update.mockResolvedValue({
      id: 9,
      eventId: 26,
      groupKey: 'Yellow',
      description: 'Yellow',
      checkout_url: null,
      product_id: null,
      color: '#94a3b8',
      pricingTiers: [
        {
          id: 1,
          name: 'Tier One',
          start_at: new Date('2026-05-08T15:00:00Z'),
          end_at: new Date('2026-05-10T16:00:00Z'),
          price: '80.00'
        },
        {
          id: 2,
          name: 'Tier Two',
          start_at: new Date('2026-05-10T16:00:00Z'),
          end_at: new Date('2026-05-12T16:00:00Z'),
          price: '90.00'
        }
      ]
    });

    const updatedGroup = await ticketService.updateTicketGroup(26, 9, {
      salesDescription: '  Includes dinner and access to the premium area.  ',
      checkoutUrl: '',
      productId: null,
      color: '#94a3b8',
      pricingTiers: [
        {
          name: 'Tier One',
          startDateTime: '2026-05-08T15:00:00.000Z',
          endDateTime: '2026-05-10T16:00:00.000Z',
          price: 80
        },
        {
          name: 'Tier Two',
          startDateTime: '2026-05-10T16:00:00.000Z',
          endDateTime: '2026-05-12T16:00:00.000Z',
          price: 90
        }
      ]
    }, 'user-1');

    expect(mockPrisma.ticketGroup.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 9 },
      data: expect.objectContaining({
        sales_description: 'Includes dinner and access to the premium area.',
        pricingTiers: expect.objectContaining({
          deleteMany: {},
          create: expect.arrayContaining([
            expect.objectContaining({
              name: 'Tier One',
              type: 'period',
              quantity: null,
              position: 0,
              price: '80'
            }),
            expect.objectContaining({
              name: 'Tier Two',
              type: 'period',
              quantity: null,
              position: 1,
              price: '90'
            })
          ])
        })
      })
    }));
    expect(updatedGroup.pricingTiers).toHaveLength(2);
  });

  test('updateTicketGroup stores quantity batches with explicit registration order', async () => {
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Yellow' });
    mockPrisma.ticket.findMany.mockResolvedValue(Array.from({ length: 50 }, () => ({ table: null })));
    mockPrisma.ticketGroup.update.mockImplementation(async ({ data }) => ({
      id: 9,
      pricingTiers: data.pricingTiers.create
    }));

    await ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        { name: 'First 25', type: 'quantity', quantity: 25, price: 50 },
        { name: 'Next 25', type: 'quantity', quantity: 25, price: 70 }
      ]
    }, 'user-1');

    expect(mockPrisma.ticketGroup.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        pricingTiers: expect.objectContaining({
          create: [
            expect.objectContaining({ name: 'First 25', type: 'quantity', quantity: 25, position: 0, start_at: null, end_at: null }),
            expect.objectContaining({ name: 'Next 25', type: 'quantity', quantity: 25, position: 1, start_at: null, end_at: null })
          ]
        })
      })
    }));
    expect(mockPrisma.ticket.findMany).toHaveBeenCalledWith({
      where: { eventId: 26, description: 'Yellow' },
      select: { table: true }
    });
  });

  test('updateTicketGroup accepts quantity batches whose cumulative quantity exactly matches group inventory', async () => {
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Yellow' });
    mockPrisma.ticket.findMany.mockResolvedValue(Array.from({ length: 50 }, () => ({ table: null })));
    mockPrisma.ticketGroup.update.mockResolvedValue({ id: 9, pricingTiers: [] });

    await expect(ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        { name: 'First 20', type: 'quantity', quantity: 20, price: 50 },
        { name: 'Last 30', type: 'quantity', quantity: 30, price: 70 }
      ]
    }, 'user-1')).resolves.toEqual(expect.objectContaining({ id: 9 }));

    expect(mockPrisma.ticketGroup.update).toHaveBeenCalledTimes(1);
  });

  test('updateTicketGroup rejects quantity batches whose cumulative quantity exceeds group inventory', async () => {
    const consoleErrorSpy = silenceExpectedConsoleError();
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Yellow' });
    mockPrisma.ticket.findMany.mockResolvedValue(Array.from({ length: 50 }, () => ({ table: null })));

    await expect(ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        { name: 'First 25', type: 'quantity', quantity: 25, price: 50 },
        { name: 'Too many remaining', type: 'quantity', quantity: 26, price: 70 }
      ]
    }, 'user-1')).rejects.toThrow('configure 51 tickets, but this ticket group only has 50');

    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test('updateTicketGroup rejects quantity batches when the ticket group has no inventory', async () => {
    const consoleErrorSpy = silenceExpectedConsoleError();
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Empty group' });
    mockPrisma.ticket.findMany.mockResolvedValue([]);

    await expect(ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        { name: 'Impossible batch', type: 'quantity', quantity: 1, price: 50 }
      ]
    }, 'user-1')).rejects.toThrow('configure 1 tickets, but this ticket group only has 0');

    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test.each([
    ['zero', 0],
    ['negative', -1],
    ['fractional', 2.5],
    ['missing', undefined]
  ])('updateTicketGroup rejects a %s ticket quantity batch', async (_caseName, quantity) => {
    const consoleErrorSpy = silenceExpectedConsoleError();
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Yellow' });

    await expect(ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        { name: 'Invalid batch', type: 'quantity', quantity, price: 50 }
      ]
    }, 'user-1')).rejects.toThrow('whole number greater than zero');

    expect(mockPrisma.ticket.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test('period batches remain independent of ticket group inventory size', async () => {
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26, description: 'Yellow' });
    mockPrisma.ticketGroup.update.mockResolvedValue({ id: 9, pricingTiers: [] });

    await ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        {
          name: 'Timed batch',
          type: 'period',
          startDateTime: '2026-05-08T15:00:00.000Z',
          endDateTime: '2026-05-10T16:00:00.000Z',
          price: 50
        }
      ]
    }, 'user-1');

    expect(mockPrisma.ticket.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.ticketGroup.update).toHaveBeenCalledTimes(1);
  });

  test('updateTicketGroup does not allow period and quantity batches in the same group', async () => {
    const consoleErrorSpy = silenceExpectedConsoleError();
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26 });

    await expect(ticketService.updateTicketGroup(26, 9, {
      pricingTiers: [
        {
          name: 'Period batch',
          type: 'period',
          startDateTime: '2026-05-08T15:00:00.000Z',
          endDateTime: '2026-05-10T16:00:00.000Z',
          price: 50
        },
        { name: 'Quantity batch', type: 'quantity', quantity: 25, price: 70 }
      ]
    }, 'user-1')).rejects.toThrow('same control type');

    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test('updateTicketGroup rejects buyer descriptions longer than 500 characters', async () => {
    const consoleErrorSpy = silenceExpectedConsoleError();

    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26 });

    await expect(ticketService.updateTicketGroup(26, 9, {
      salesDescription: 'a'.repeat(501),
      pricingTiers: []
    }, 'user-1')).rejects.toThrow('cannot exceed 500 characters');

    expect(mockPrisma.ticketGroup.update).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error updating ticket group:',
      expect.any(Error)
    );
  });

  test('updateTicketGroup stores timezone-less pricing tier datetimes using the app timezone', async () => {
    mockPrisma.event.findFirst.mockResolvedValue({ id: 26, created_by: 'user-1' });
    mockPrisma.ticketGroup.findFirst.mockResolvedValue({ id: 9, eventId: 26 });
    mockPrisma.ticketGroup.update.mockImplementation(async ({ data }) => ({
      id: 9,
      pricingTiers: data.pricingTiers.create
    }));

    const updatedGroup = await ticketService.updateTicketGroup(26, 9, {
      checkoutUrl: '',
      productId: null,
      color: '#94a3b8',
      pricingTiers: [
        {
          name: 'Lote 1',
          startDateTime: '2026-05-08T20:00',
          endDateTime: '2026-05-08T23:30',
          price: 80
        }
      ]
    }, 'user-1');

    expect(mockPrisma.ticketGroup.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        pricingTiers: expect.objectContaining({
          create: [
            expect.objectContaining({
              name: 'Lote 1',
              start_at: expect.any(Date),
              end_at: expect.any(Date),
              price: '80'
            })
          ]
        })
      })
    }));
    expect(updatedGroup.pricingTiers[0].start_at.toISOString()).toBe('2026-05-08T23:00:00.000Z');
    expect(updatedGroup.pricingTiers[0].end_at.toISOString()).toBe('2026-05-09T02:30:00.000Z');
  });
});

describe('Table and individual sale units', () => {
  const seats = (table) => Array.from({ length: 8 }, (_, index) => ({
    id: table * 10 + index, table, description: 'Yellow', price: '100.00', identificationNumber: table * 10 + index
  }));
  const tiers = [{ type: 'quantity', name: 'First', quantity: 1, price: '600' }];
  const groups = (pricingTiers = tiers) => new Map([['Yellow', { product_id: 'p1', pricingTiers }]]);
  const inventory = [11, 12, 13].flatMap(seats);

  test('one discounted table and two regular tables keep all 24 seats', () => {
    const pricing = ticketService.resolveTicketGroupPricing({ defaultPrice: 100, pricingTiers: tiers });
    expect(ticketService.batchSlots(pricing, 0, 3).map(t => t.price)).toEqual([600]);
    const cart = ticketService.priceCart(inventory, groups(), new Map());
    expect(cart.total).toBe(2200);
    expect(cart.items).toEqual([
      { id: 'p1', name: 'Yellow', value: 75, quantity: 8 },
      { id: 'p1', name: 'Yellow', value: 100, quantity: 16 }
    ]);
    expect(ticketService.saleUnits(inventory).flat()).toEqual(inventory);
  });

  test('the fallback sums distinct ticket prices even within one table', () => {
    const tickets = seats(11).slice(0, 2);
    tickets[1].price = '80.49';
    const cart = ticketService.priceCart(tickets, groups([]), new Map());
    expect(cart.total).toBe(180.49);
    expect(cart.ticketPrices).toEqual({ 110: 100, 111: 80.49 });
  });

  test('splits a batch in cents without changing the unsold ticket prices', () => {
    const tickets = seats(11).slice(0, 3);
    const cart = ticketService.priceCart(tickets, groups([{ ...tiers[0], price: 100 }]), new Map());
    expect(cart.total).toBe(100);
    expect(cart.ticketPrices).toEqual({ 110: 33.34, 111: 33.33, 112: 33.33 });
    expect(cart.items.map(({ quantity, value }) => [quantity, value])).toEqual([[1, 33.34], [2, 33.33]]);
    expect(tickets.map(ticket => ticket.price)).toEqual(['100.00', '100.00', '100.00']);
  });

  test('a sold table consumes one slot in both the organizer and checkout', async () => {
    const prisma = new PrismaClient();
    const sold = seats(11).map(t => ({ ...t, order: 'paid' }));
    prisma.ticket.findMany.mockResolvedValueOnce(sold).mockResolvedValueOnce([...sold, ...seats(12)]);
    prisma.event.findFirst.mockResolvedValue({ id: 26 });
    prisma.ticketGroup.findMany.mockResolvedValue([{ groupKey: 'Yellow', pricingTiers: tiers }]);
    const counts = await ticketService.getTicketGroupSoldCounts(26);
    expect(counts.get('Yellow')).toBe(1);
    expect(ticketService.priceCart(seats(12), groups(), counts).total).toBe(800);
    const [group] = await ticketService.getTicketGroupsByEvent(26, 'owner');
    expect(group).toMatchObject({ unitCount: 2, ticketCount: 16, soldCount: 1, activePrice: 100 });
  });

  test('a table never splits across two quantity batches', () => {
    const batches = [{ ...tiers[0], quantity: 2 }, { ...tiers[0], name: 'Next', price: 700 }];
    const sold = new Map([['Yellow', 1]]);
    const cart = ticketService.priceCart(inventory, groups(batches), sold);
    expect(cart.items.map(item => item.value)).toEqual([75, 87.5, 100]);
    expect(cart.total).toBe(2100);
  });

  test('period pricing covers a complete table once', () => {
    const period = [{ name: 'Sale', type: 'period', start_at: new Date(0), end_at: new Date('2100-01-01'), price: 550 }];
    expect(ticketService.priceCart(inventory, groups(period), new Map()).total).toBe(1650);
  });

  test('individual tickets keep their own fallback prices and consume separate slots', () => {
    const tickets = [80, 90, 100].map((price, id) => ({ id, description: 'Yellow', table: null, price }));
    expect(ticketService.priceCart(tickets, groups([]), new Map()).total).toBe(270);
    expect(ticketService.priceCart(tickets, groups([{ ...tiers[0], price: 60 }]), new Map()).total).toBe(250);
  });

  test('rejects a fourth batch unit when 24 seats form three tables', async () => {
    const prisma = new PrismaClient();
    prisma.event.findFirst.mockResolvedValue({ id: 26 });
    prisma.ticketGroup.findFirst.mockResolvedValue({ description: 'Yellow' });
    prisma.ticket.findMany.mockResolvedValueOnce(inventory);
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await expect(ticketService.updateTicketGroup(26, 9, {
        pricingTiers: [{ ...tiers[0], quantity: 4 }]
      }, 'owner')).rejects.toThrow('only has 3');
    } finally {
      spy.mockRestore();
    }
  });

  test('partial table requests fail before any seat is reserved', async () => {
    const prisma = new PrismaClient();
    const ticket = {
      findMany: jest.fn().mockResolvedValue([{ ...seats(11)[0], id: 1 }]),
      findFirst: jest.fn().mockResolvedValue({ id: 2 }),
      updateMany: jest.fn()
    };
    prisma.$transaction.mockImplementationOnce(callback => callback({ ticket }));
    await expect(ticketService.reserveTicketsForCart(26, [1], {})).rejects.toMatchObject({ status: 409 });
    expect(ticket.updateMany).not.toHaveBeenCalled();
  });
});

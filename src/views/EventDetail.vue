<template>
  <div class="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
    <!-- Loading State -->
    <div v-if="isLoadingEvent" class="rounded-3xl border border-slate-100 bg-white px-6 py-10 text-center shadow-md">
      <div class="inline-flex items-center gap-2 text-slate-600">
        <span class="h-4 w-4 rounded-full border-2 border-slate-600 border-t-transparent animate-spin"></span>
        Loading event...
      </div>
    </div>

    <!-- Event Not Found -->
    <div v-else-if="!event" class="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center space-y-4">
      <div class="text-6xl">❌</div>
      <h4 class="text-xl font-semibold text-slate-900">Event Not Found</h4>
      <p class="text-slate-500">The event you're looking for doesn't exist or you don't have access to it.</p>
      <router-link to="/events" class="inline-flex items-center gap-2 rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-primary-700 transition">Back to Events</router-link>
    </div>

    <!-- Event Detail -->
    <div v-else class="space-y-6">
      <!-- Event Header -->
      <header class="rounded-3xl bg-white border border-slate-100 px-6 py-6 shadow-lg flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="min-w-0 flex-1">
          <nav class="text-sm text-slate-500 mb-2">
            <router-link to="/events" class="hover:text-primary-600">Events</router-link>
            <span class="mx-2">/</span>
            <span class="text-slate-900">{{ event.title }}</span>
          </nav>
          <h1 class="text-3xl font-semibold text-slate-900">{{ event.title }}</h1>
          <div
            v-if="event.description"
            class="event-detail-description rich-text-content mt-2 text-sm text-slate-500"
            v-html="event.description"
          ></div>
          <div class="flex flex-wrap gap-4 mt-3 text-sm text-slate-600">
            <span class="inline-flex items-center gap-2"><i class="fas fa-calendar"></i> {{ formatDate(event.date) }}</span>
            <span v-if="event.venue" class="inline-flex items-center gap-2"><i class="fas fa-map-marker-alt"></i> {{ event.venue }}</span>
          </div>
        </div>
        <div class="flex gap-3 flex-wrap items-center">
          <a
            v-if="publicLandingUrl"
            :href="publicLandingUrl"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <i class="fas fa-external-link-alt"></i> Public Landing
          </a>
          <router-link :to="`/events`" class="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
            <i class="fas fa-arrow-left"></i> Back
          </router-link>
          <router-link
            :to="`/events/${event.id}/checkin-search`"
            class="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-emerald-600 transition"
          >
            <i class="fas fa-search text-xs"></i> Manual check-in
          </router-link>
          <router-link
            to="/qr-checkin"
            class="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition"
          >
            <i class="fas fa-qrcode text-xs"></i> Scan QR
          </router-link>
          <router-link
            :to="`/events/${event.id}/kit-pickup-search`"
            class="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-50 transition"
          >
            <i class="fas fa-box text-xs" aria-hidden="true"></i> Manual kit pickup
          </router-link>
        </div>
      </header>

      <!-- Ticket Statistics -->
      <section v-if="stats" class="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <div class="rounded-2xl bg-primary-600 text-white p-5 shadow-sm">
          <p class="text-3xl font-semibold">{{ stats.totalTickets }}</p>
          <p class="text-sm text-white/80 mt-1">Total Tickets</p>
        </div>
        <div class="rounded-2xl bg-emerald-500 text-white p-5 shadow-sm">
          <p class="text-3xl font-semibold">{{ stats.totalSold || 0 }}</p>
          <p class="text-sm text-white/80 mt-1">Total Sold</p>
        </div>
        <div class="rounded-2xl bg-slate-500 text-white p-5 shadow-sm">
          <p class="text-3xl font-semibold">{{ stats.totalRemaining || 0 }}</p>
          <p class="text-sm text-white/80 mt-1">Total Remaining</p>
        </div>
        <div class="rounded-2xl bg-sky-500 text-white p-5 shadow-sm">
          <p class="text-3xl font-semibold">{{ stats.totalConfirmed || 0 }}</p>
          <p class="text-sm text-white/80 mt-1">Total Confirmed</p>
        </div>
        <div class="rounded-2xl bg-amber-500 text-white p-5 shadow-sm">
          <p class="text-3xl font-semibold">{{ stats.checkedInTickets || 0 }}</p>
          <p class="text-sm text-white/80 mt-1">Checked-In</p>
        </div>
        <div class="rounded-2xl bg-sky-700 text-white p-5 shadow-sm">
          <p class="text-3xl font-semibold" role="status">{{ isLoadingTickets ? '—' : collectedTicketCount }}</p>
          <p class="text-sm text-white/80 mt-1">Kits picked up</p>
        </div>
      </section>

      <section class="rounded-3xl border border-slate-100 bg-white shadow-sm overflow-hidden">
        <h3>
          <button
            type="button"
            class="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-xl font-semibold text-slate-900 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-500"
            :aria-expanded="ticketGroupsExpanded"
            aria-controls="event-ticket-groups"
            @click="ticketGroupsExpanded = !ticketGroupsExpanded"
          >
            Ticket Groups
            <i
              class="fas fa-chevron-down text-xs text-slate-500 motion-safe:transition-transform"
              :class="{ 'rotate-180': ticketGroupsExpanded }"
              aria-hidden="true"
            ></i>
          </button>
        </h3>
        <div v-show="ticketGroupsExpanded" id="event-ticket-groups">
          <p class="px-6 pb-4 text-sm text-slate-500">Manage group-specific checkout links shown on the public landing page.</p>

          <div v-if="ticketGroups.length === 0" class="border-t border-slate-100 px-6 py-8 text-sm text-slate-500">
            Create tickets or batches first to generate editable groups.
          </div>

          <div v-else class="divide-y divide-slate-100 border-t border-slate-100">
            <div
              v-for="group in ticketGroups"
              :key="group.id || group.groupKey"
              class="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
            >
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-3">
                  <h4 class="text-base font-semibold text-slate-900">{{ group.description }}</h4>
                  <span
                    class="rounded-full px-2.5 py-1 text-xs font-semibold"
                    :class="group.active !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'"
                  >
                    {{ group.active !== false ? 'Active' : 'Inactive' }}
                  </span>
                  <span v-if="group.tables?.length" class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    Tables {{ group.tables.join(', ') }}
                  </span>
                </div>
                <p class="text-sm text-slate-500">
                  {{ group.ticketCount }} ticket(s), {{ group.availableCount }} available
                </p>
                <p v-if="group.salesDescription" class="max-w-2xl text-sm text-slate-600">
                  {{ group.salesDescription }}
                </p>
                <p class="text-xs text-slate-500">
                  Current price per {{ group.tables?.length && group.activePricingTier ? 'table' : 'ticket' }}: {{ formatCurrency(group.activePrice ?? group.price) }}
                  <span v-if="group.activePricingTier"> • Active tier: {{ group.activePricingTier.name }}</span>
                </p>
                <p class="text-xs text-slate-500 break-all" v-if="event?.saleMode === 'checkout'">
                  {{ group.checkoutUrl || 'Using event checkout URL fallback' }}
                </p>
                <p class="text-xs text-slate-500 break-all" v-else>
                  Product ID: {{ group.productId || 'Not configured' }}
                </p>
              </div>
              <button
                class="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                @click="editGroup(group)"
              >
                <i class="fas fa-link text-xs"></i> Edit Group
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Ticket Management -->
      <section class="rounded-3xl border border-slate-100 bg-white shadow-sm overflow-hidden">
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4 flex-1">
            <h3 class="text-xl font-semibold text-slate-900">Tickets</h3>
            <div class="relative flex-1 max-w-sm sm:min-w-40">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <i class="fas fa-search text-xs"></i>
              </span>
              <input 
                type="text" 
                class="w-full rounded-full border border-slate-200 pl-10 pr-10 py-2 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition bg-white"
                aria-label="Search tickets"
                placeholder="Search buyer, ticket #, or order"
                v-model="searchValue"
              >
              <button
                type="button"
                aria-label="Clear ticket search"
                v-if="searchValue" 
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                @click="searchValue = ''"
              >
                <i class="fas fa-times text-xs"></i>
              </button>
            </div>
            <select
              v-model="selectedTable"
              aria-label="Filter tickets by table"
              class="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option :value="null">All tables</option>
              <option v-for="table in registeredTables" :key="table" :value="table">
                Table {{ table }}
              </option>
            </select>
            <input
              v-model="orderFilter"
              type="search"
              aria-label="Filter tickets by order"
              placeholder="Filter by order..."
              class="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:w-40"
            >
          </div>
          <div class="flex gap-3 flex-wrap">
            <button class="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-emerald-600 transition" @click="showCreateModal">
              <i class="fas fa-plus text-xs"></i> Add Ticket
            </button>
            <button class="inline-flex items-center gap-2 rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-sky-600 transition" @click="showBatchCreateModal">
              <i class="fas fa-layer-group text-xs"></i> Batch Create
            </button>
            <button
              class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50 transition disabled:opacity-60"
              @click="exportTicketsCsv"
              :disabled="isLoadingTickets || sortedTickets.length === 0"
              title="Export tickets to CSV"
            >
              <i class="fas fa-file-csv text-xs"></i> Export CSV
            </button>
          </div>
        </div>

        <!-- Bulk Actions Toolbar -->
        <div v-if="selectedTicketIds.length > 0" class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-3 bg-sky-50 border-b border-sky-100">
          <span class="text-sm text-sky-700 font-medium">
            <strong>{{ selectedTicketIds.length }}</strong> ticket(s) selected
          </span>
          <div class="flex gap-2 flex-wrap">
            <template v-for="mode in ticketActionModes" :key="mode">
              <button
                v-if="selectedPendingTicketIds[mode].length"
                type="button"
                class="rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-60"
                :class="mode === 'pickup' ? 'border border-sky-300 bg-white text-sky-800 hover:bg-sky-50' : 'bg-emerald-700 text-white hover:bg-emerald-800'"
                :disabled="Boolean(pendingTicketAction)"
                @click="runSelectedTicketAction(mode)"
              >
                {{ mode === 'pickup' ? 'Pick up selected kits' : 'Check in selected' }} ({{ selectedPendingTicketIds[mode].length }})
              </button>
            </template>
            <button class="inline-flex items-center gap-1.5 rounded-full bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition shadow-sm" @click="showBulkEditModal">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button
              class="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 transition shadow-sm disabled:opacity-60"
              @click="resendSelectedEmails"
              :disabled="isResending"
              title="Resend ticket emails for selected tickets"
            >
              <i class="fas fa-envelope"></i> {{ isResending ? 'Sending...' : 'Resend Emails' }}
            </button>
            <button class="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-600 transition shadow-sm" @click="confirmBulkDelete">
              <i class="fas fa-trash"></i> Delete
            </button>
            <button class="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition" @click="clearSelection">
              <i class="fas fa-times"></i> Clear
            </button>
          </div>
          <template v-for="mode in ticketActionModes" :key="mode">
            <p v-if="groupErrors[mode].selection" class="text-sm text-rose-700" role="alert">{{ groupErrors[mode].selection }}</p>
          </template>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-xs lg:hidden">
          <label class="inline-flex items-center gap-2 py-2">
            <input
              type="checkbox"
              :checked="isAllSelected"
              :disabled="isLoadingTickets || !sortedTickets.length"
              class="h-4 w-4 rounded border-slate-300 text-primary-600"
              @change="toggleSelectAll"
            >
            Select all
          </label>
          <div class="flex items-center gap-1">
            <select :value="sortKey" aria-label="Sort tickets by" class="rounded-lg border border-slate-200 bg-white px-2 py-2" @change="sortBy($event.target.value)">
              <option v-for="column in ticketColumns" :key="column.key" :value="column.key">{{ column.label }}</option>
              <option value="description">Description</option>
            </select>
            <button
              type="button"
              :aria-label="sortOrder === 'asc' ? 'Sort descending' : 'Sort ascending'"
              class="rounded-lg border border-slate-200 px-2 py-2"
              @click="sortBy(sortKey)"
            >
              <i :class="['fas', sortOrder === 'asc' ? 'fa-arrow-up' : 'fa-arrow-down']" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="lg:overflow-x-auto">
          <table class="ticket-table w-full text-left text-sm text-slate-700" role="table" aria-label="Event tickets">
            <thead class="hidden border-b bg-slate-50 text-xs text-slate-600 lg:table-header-group" role="rowgroup">
              <tr role="row">
                <th scope="col" class="px-3 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all visible tickets"
                    :checked="isAllSelected"
                    @change="toggleSelectAll"
                    class="h-4 w-4 rounded border-slate-300 text-primary-600"
                  >
                </th>
                <th
                  v-for="column in ticketColumns"
                  :key="column.key"
                  scope="col"
                  class="px-3 py-3"
                  :aria-sort="sortKey === column.key || (column.key === 'identificationNumber' && sortKey === 'description')
                    ? (sortOrder === 'asc' ? 'ascending' : 'descending')
                    : undefined"
                >
                  <button type="button" class="text-left font-semibold hover:text-slate-900" @click="sortBy(column.key)">
                    {{ column.label }}
                    <i v-if="sortKey === column.key" :class="['fas', sortOrder === 'asc' ? 'fa-sort-up' : 'fa-sort-down']" aria-hidden="true"></i>
                  </button>
                  <button
                    v-if="column.key === 'identificationNumber'"
                    type="button"
                    class="block text-xs hover:text-slate-900"
                    @click="sortBy('description')"
                  >
                    Description
                    <i v-if="sortKey === 'description'" :class="['fas', sortOrder === 'asc' ? 'fa-sort-up' : 'fa-sort-down']" aria-hidden="true"></i>
                  </button>
                </th>
                <th scope="col" class="px-3 py-3">More</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100" role="rowgroup">
              <tr v-if="isLoadingTickets" role="row">
                <td colspan="8" class="block px-5 py-12 text-center text-slate-500 lg:table-cell" role="cell">Loading tickets…</td>
              </tr>
              <tr v-else-if="sortedTickets.length === 0" role="row">
                <td colspan="8" class="block px-5 py-12 text-center text-slate-500 lg:table-cell" role="cell">
                  {{ tickets.length === 0 ? 'No tickets yet. Create your first ticket for this event!' : 'No tickets match the current filters.' }}
                </td>
              </tr>
              <template v-else>
                <template v-for="group in ticketRowGroups" :key="group.key">
                  <tr v-if="group.order" class="bg-slate-50" role="row">
                    <th colspan="8" class="block px-4 py-2 text-sm font-semibold text-slate-700 lg:table-cell">
                      Order {{ group.order }} · {{ group.tickets.filter(ticket => ticket.checkedIn).length }} of {{ group.tickets.length }} checked in
                      · {{ group.tickets.filter(ticket => ticket.accessoryCollected).length }} of {{ group.tickets.length }} kits picked up
                    </th>
                  </tr>
                  <tr
                    v-for="ticket in group.tickets"
                    :key="ticket.id"
                    class="ticket-row align-top"
                    :class="{ 'bg-emerald-50/60': group.order && isPartialOrderMatch(group, ticket) }"
                    role="row"
                  >
                    <td class="ticket-select" role="cell">
                      <input
                        type="checkbox"
                        :aria-label="`Select ticket #${ticket.identificationNumber}`"
                        :checked="selectedTicketIds.includes(ticket.id)"
                        @change="toggleTicketSelection(ticket.id)"
                        class="mt-1 h-4 w-4 rounded border-slate-300 text-primary-600"
                      >
                    </td>
                    <td class="ticket-buyer min-w-0 lg:max-w-56" role="cell">
                      <p class="break-words font-semibold text-slate-900">{{ ticket.buyer || 'No attendee name' }}</p>
                      <p v-if="ticket.buyerEmail" class="break-all text-xs text-slate-500">{{ ticket.buyerEmail }}</p>
                    </td>
                    <td class="ticket-number min-w-0" role="cell">
                      <button
                        v-if="isSoldTicket(ticket)"
                        type="button"
                        class="inline-flex min-h-8 items-center gap-1.5 rounded-sm font-semibold text-sky-700 hover:text-sky-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
                        :aria-label="`Print ticket #${ticket.identificationNumber}`"
                        :aria-busy="printingTicketIds.has(ticket.id)"
                        :disabled="printingTicketIds.has(ticket.id)"
                        title="Open printable ticket PDF"
                        @click="printTicket(ticket)"
                      >
                        <span class="underline underline-offset-2">#{{ ticket.identificationNumber }}</span>
                        <i class="fas text-xs" :class="printingTicketIds.has(ticket.id) ? 'fa-spinner animate-spin' : 'fa-print'" aria-hidden="true"></i>
                      </button>
                      <p v-else class="font-semibold text-slate-900">#{{ ticket.identificationNumber }}</p>
                      <p class="break-words text-xs text-slate-500">{{ ticket.description }}</p>
                      <p v-if="ticketPrintErrors[ticket.id]" class="mt-1 text-xs text-rose-700" role="alert">{{ ticketPrintErrors[ticket.id] }}</p>
                      <p v-if="group.order && isPartialOrderMatch(group, ticket)" class="text-xs font-semibold text-emerald-800">Search match</p>
                    </td>
                    <td class="ticket-location text-xs lg:text-sm" role="cell">
                      <p v-if="ticket.table != null">Table {{ ticket.table }}</p>
                      <p v-if="ticket.location" class="break-words">{{ ticket.location }}</p>
                      <span v-if="ticket.table == null && !ticket.location" class="hidden text-slate-400 lg:inline">—</span>
                    </td>
                    <td
                      v-for="mode in ticketActionModes"
                      :key="mode"
                      :class="mode === 'pickup' ? 'ticket-kit lg:w-36' : 'ticket-checkin lg:w-36'"
                      role="cell"
                    >
                      <TicketStatusAction
                        :ticket="ticket"
                        :mode="mode"
                        :pending="isTicketActionPending(mode, ticket.id)"
                        :disabled="Boolean(pendingTicketAction)"
                        :error="rowErrors[mode][ticket.id]"
                        @submit="applyTicketAction(mode, [ticket.id])"
                      />
                    </td>
                    <td class="ticket-order min-w-0 text-xs lg:text-sm" role="cell">
                      <button
                        v-if="ticket.order"
                        type="button"
                        class="break-all text-left font-semibold text-sky-700 hover:underline"
                        title="Open confirmation page"
                        @click="openConfirmationPage(ticket.order)"
                      >
                        <span class="lg:hidden">Order </span>{{ ticket.order }}
                      </button>
                      <span v-else class="hidden text-slate-400 lg:inline">—</span>
                    </td>
                    <td class="ticket-more" role="cell">
                      <details name="ticket-row-actions">
                        <summary class="cursor-pointer rounded-lg px-2 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                          More<span class="sr-only"> actions for ticket #{{ ticket.identificationNumber }}</span>
                        </summary>
                        <div class="mt-1 grid gap-1 text-left text-sm [&>button]:rounded [&>button]:px-2 [&>button]:py-1 [&>button]:text-left [&>button:hover]:bg-slate-100" @click="closeTicketActions">
                          <button type="button" @click="editTicket(ticket)">Edit details</button>
                          <button v-if="canShowEmailAction(ticket)" type="button" :disabled="isResending" @click="sendTicketEmailAction(ticket)">
                            {{ getEmailActionTitle(ticket) }}
                          </button>
                          <button type="button" class="text-rose-700" @click="deleteTicket(ticket.id)">Delete</button>
                        </div>
                      </details>
                    </td>
                  </tr>
                </template>
              </template>
            </tbody>
          </table>
        </div>
      </section>

        <!-- Error Messages -->
        <div v-if="error" class="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-4 text-sm text-rose-700 flex items-center justify-between gap-3">
          <div>
            <strong>Error:</strong> {{ error }}
          </div>
          <button class="text-xs font-semibold text-rose-600 underline" @click="loadTickets">Retry</button>
        </div>
    </div>

    <div v-if="isGroupModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" @click.self="isGroupModalOpen = false">
      <div class="w-full max-w-3xl rounded-3xl bg-white shadow-xl border border-slate-100 overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <h5 class="text-lg font-semibold text-slate-900">Edit Group</h5>
          <button class="text-slate-400 hover:text-slate-600 transition p-2 rounded-full hover:bg-slate-100" @click="isGroupModalOpen = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="max-h-[75vh] space-y-5 overflow-y-auto p-6">
          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Group name</p>
              <p class="mt-1 text-sm font-semibold text-slate-900">{{ groupForm.description || '-' }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Tables</p>
              <p class="mt-1 text-sm font-semibold text-slate-900">{{ groupForm.tables || '-' }}</p>
            </div>
          </div>
          <label class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span>
              <span class="block text-sm font-semibold text-slate-700">Active on public page</span>
              <span class="mt-1 block text-xs text-slate-500">Inactive groups are hidden from the public event landing page.</span>
            </span>
            <input
              v-model="groupForm.active"
              type="checkbox"
              class="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            >
          </label>
          <div>
            <label for="groupSalesDescription" class="block text-sm font-semibold text-slate-700 mb-2">Buyer description</label>
            <textarea
              id="groupSalesDescription"
              v-model="groupForm.salesDescription"
              rows="3"
              maxlength="500"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
              placeholder="Explain what this ticket group includes and how it works."
            ></textarea>
            <div class="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
              <p>Shown below the group name on the public sales page.</p>
              <span>{{ groupForm.salesDescription.length }}/500</span>
            </div>
          </div>
          <div v-if="event?.saleMode === 'checkout'">
            <label for="groupCheckoutUrl" class="block text-sm font-semibold text-slate-700 mb-2">Group checkout URL</label>
            <input
              id="groupCheckoutUrl"
              v-model="groupForm.checkoutUrl"
              type="url"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
              placeholder="https://..."
            >
            <p class="mt-2 text-xs text-slate-500">Leave empty to use the event checkout URL on the public landing page.</p>
            <p v-if="groupForm.checkoutUrl && !isValidCheckoutUrl" class="mt-2 text-xs font-semibold text-red-600">Enter a valid HTTP or HTTPS URL.</p>
          </div>
          <div v-else>
            <label for="groupProductId" class="block text-sm font-semibold text-slate-700 mb-2">Product ID *</label>
            <input
              id="groupProductId"
              v-model.number="groupForm.productId"
              type="number"
              min="1"
              required
              :aria-invalid="!isValidProductId"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
              placeholder="45"
            >
            <p class="mt-2 text-xs text-slate-500">Nova.Money product ID used in the shopping cart payload for this group.</p>
            <p v-if="!isValidProductId" class="mt-2 text-xs font-semibold text-red-600">Enter a positive whole-number product ID.</p>
          </div>
          <div>
            <label for="groupColor" class="block text-sm font-semibold text-slate-700 mb-2">Group Color</label>
            <div class="flex items-center gap-3">
              <input
                id="groupColor"
                v-model="groupForm.color"
                type="color"
                class="h-11 w-16 rounded-xl border border-slate-200 bg-slate-50 p-1"
              >
              <input
                v-model="groupForm.color"
                type="text"
                required
                :aria-invalid="!isValidGroupColor"
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
                placeholder="#EAB308"
              >
            </div>
            <p class="mt-2 text-xs text-slate-500">Shown as the color bar on the public landing page for this ticket group.</p>
            <p v-if="!isValidGroupColor" class="mt-2 text-xs font-semibold text-red-600">Use a six-digit hexadecimal color such as #EAB308.</p>
          </div>
          <div class="space-y-4 border-t border-slate-100 pt-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h6 class="text-sm font-semibold text-slate-900">Sales Batches</h6>
                <p class="mt-1 text-xs text-slate-500">{{ groupForm.tables ? 'Enter the full table price. It is split among the tickets at checkout. Outside a batch, the individual ticket prices apply.' : 'Each batch unit covers one ticket.' }} Quantity batches are applied in the order registered.</p>
              </div>
              <div class="flex items-center gap-2">
                <select
                  v-model="groupForm.pricingType"
                  class="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  @change="applyPricingType"
                >
                  <option value="period">By sales period</option>
                  <option value="quantity">By sales quantity</option>
                </select>
                <button
                  type="button"
                  class="inline-flex items-center gap-2 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  @click="addPricingTier"
                >
                  <i class="fas fa-plus text-[0.65rem]"></i> Add Batch
                </button>
              </div>
            </div>

            <div v-if="groupForm.pricingTiers.length === 0" class="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
              No sales batches configured.
            </div>

            <p
              v-if="groupForm.pricingType === 'quantity' && groupForm.pricingTiers.length"
              class="text-xs font-semibold"
              :class="batchQuantityIsValid ? 'text-slate-500' : 'text-red-600'"
            >
              Configured {{ configuredBatchQuantity }} of {{ groupForm.unitCount }} {{ batchUnit }}(s).
              <span v-if="!batchQuantitiesArePositiveIntegers">Every batch must contain a whole number of at least 1 {{ batchUnit }}.</span>
              <span v-else-if="batchQuantityExceedsInventory">Reduce the batch quantities to fit this ticket group.</span>
            </p>

            <div v-if="groupForm.pricingTiers.length" class="space-y-4">
              <div
                v-for="(tier, index) in groupForm.pricingTiers"
                :key="`tier-${index}`"
                class="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div class="flex items-center justify-between gap-3">
                  <p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Batch {{ index + 1 }}</p>
                  <button
                    type="button"
                    class="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-white"
                    @click="removePricingTier(index)"
                  >
                    Remove
                  </button>
                </div>
                <div class="mt-4 grid gap-4 md:grid-cols-2">
                  <div class="md:col-span-2">
                    <label class="mb-2 block text-sm font-semibold text-slate-700">Batch Name *</label>
                    <input
                      v-model="tier.name"
                      type="text"
                      required
                      :aria-invalid="!String(tier.name || '').trim()"
                      class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
                      placeholder="Early Bird"
                    >
                    <p v-if="!String(tier.name || '').trim()" class="mt-2 text-xs font-semibold text-red-600">Batch name is required.</p>
                  </div>
                  <div v-if="tier.type === 'period'">
                    <label class="mb-2 block text-sm font-semibold text-slate-700">Start Datetime *</label>
                    <input
                      v-model="tier.startDateTime"
                      type="datetime-local"
                      required
                      class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
                    >
                    <p v-if="!tier.startDateTime" class="mt-2 text-xs font-semibold text-red-600">Start datetime is required.</p>
                  </div>
                  <div v-if="tier.type === 'period'">
                    <label class="mb-2 block text-sm font-semibold text-slate-700">End Datetime *</label>
                    <input
                      v-model="tier.endDateTime"
                      type="datetime-local"
                      required
                      class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
                    >
                    <p v-if="!tier.endDateTime" class="mt-2 text-xs font-semibold text-red-600">End datetime is required.</p>
                    <p v-else-if="tier.startDateTime && !periodBatchEndsAfterStart(tier)" class="mt-2 text-xs font-semibold text-red-600">End datetime must be after the start.</p>
                  </div>
                  <div v-else>
                    <label class="mb-2 block text-sm font-semibold text-slate-700">{{ groupForm.tables ? 'Tables' : 'Tickets' }} in Batch *</label>
                    <input
                      v-model.number="tier.quantity"
                      type="number"
                      min="1"
                      :max="groupForm.unitCount"
                      step="1"
                      required
                      :aria-invalid="!batchQuantitiesArePositiveIntegers || batchQuantityExceedsInventory"
                      class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
                      placeholder="25"
                    >
                  </div>
                  <div>
                    <label class="mb-2 block text-sm font-semibold text-slate-700">Price per {{ batchUnit }} *</label>
                    <input
                      v-model.number="tier.price"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      :aria-invalid="!batchPriceIsValid(tier)"
                      class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500"
                      placeholder="50.00"
                    >
                    <p v-if="!batchPriceIsValid(tier)" class="mt-2 text-xs font-semibold text-red-600">Enter a price of zero or more.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="periodBatchesOverlap" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            Sales periods cannot overlap. Adjust the start or end datetime of the affected batches.
          </div>
          <div v-if="groupValidationErrors.length" class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Correct {{ groupValidationErrors.length }} validation issue(s) before saving the ticket group.
          </div>
        </div>
        <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
          <button class="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition" @click="isGroupModalOpen = false">Cancel</button>
          <button class="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-primary-500 transition disabled:opacity-60" @click="saveGroup" :disabled="isLoading || !isGroupFormValid">
            {{ isLoading ? 'Saving...' : 'Save Group' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Ticket Modal -->
    <div v-if="isTicketModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" @click.self="isTicketModalOpen = false">
      <div class="w-full max-w-2xl rounded-3xl bg-white shadow-xl border border-slate-100 overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <div>
            <h5 class="text-lg font-semibold text-slate-900">{{ isEditingTicket ? 'Edit Ticket' : 'Create Ticket' }}</h5>
            <p v-if="isEditingTicket" class="text-xs text-slate-500">Internal ID {{ currentTicketId }}</p>
          </div>
          <button class="text-slate-400 hover:text-slate-600 transition p-2 rounded-full hover:bg-slate-100" @click="isTicketModalOpen = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="p-6 max-h-[70vh] overflow-y-auto">
          <form class="space-y-4" @submit.prevent="saveTicket">
            <div>
              <label for="ticketDescription" class="block text-sm font-semibold text-slate-700 mb-2">Description *</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketDescription" 
                v-model="ticketForm.description" 
                required
              >
            </div>
            <div>
              <label for="ticketPrice" class="block text-sm font-semibold text-slate-700 mb-2">Price per ticket *</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500 text-sm">$</span>
                <input 
                  type="number" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="ticketPrice" 
                  v-model="ticketForm.price" 
                  step="0.01" 
                  min="0"
                  required
                >
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="ticketLocation" class="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                <input 
                  type="text" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="ticketLocation" 
                  v-model="ticketForm.location"
                >
              </div>
              <div>
                <label for="ticketTable" class="block text-sm font-semibold text-slate-700 mb-2">Table</label>
                <input 
                  type="number" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="ticketTable" 
                  v-model="ticketForm.table" 
                  min="1"
                >
              </div>
            </div>
            <div>
              <label for="ticketBuyer" class="block text-sm font-semibold text-slate-700 mb-2">Buyer</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketBuyer" 
                v-model="ticketForm.buyer"
              >
            </div>
            <div>
              <label for="ticketBuyerDocument" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Document</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketBuyerDocument" 
                v-model="ticketForm.buyerDocument"
              >
            </div>
            <div>
              <label for="ticketBuyerEmail" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Email</label>
              <input 
                type="email" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketBuyerEmail" 
                v-model="ticketForm.buyerEmail"
              >
            </div>
            <div>
              <label for="ticketBuyerPhone" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Phone</label>
              <input 
                type="tel" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketBuyerPhone" 
                v-model="ticketForm.buyerPhone"
              >
            </div>
            <div>
              <label for="ticketOrder" class="block text-sm font-semibold text-slate-700 mb-2">Order</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketOrder" 
                v-model="ticketForm.order"
              >
            </div>
            <div>
              <label for="ticketSalesEndDateTime" class="block text-sm font-semibold text-slate-700 mb-2">Sales End Date & Time</label>
              <input 
                type="datetime-local" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="ticketSalesEndDateTime" 
                v-model="ticketForm.salesEndDateTime"
              >
              <p class="mt-2 text-xs text-slate-500">Optional: Set when ticket sales should end</p>
            </div>
            
            <!-- Check-in Status Section -->
            <div v-if="isEditingTicket" class="space-y-4 pt-4 border-t border-slate-100">
              <h6 class="text-sm font-bold text-slate-900 uppercase tracking-wider">Check-in Status</h6>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div class="flex items-center gap-3 h-[42px]">
                  <input 
                    type="checkbox" 
                    class="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                    id="ticketCheckedIn" 
                    v-model="ticketForm.checkedIn"
                    @change="onCheckedInChange"
                  >
                  <label class="text-sm font-semibold text-slate-700 flex items-center gap-2" for="ticketCheckedIn">
                    Checked In
                    <span v-if="ticketForm.checkedIn" class="text-emerald-500">
                      <i class="fas fa-check-circle"></i>
                    </span>
                  </label>
                </div>
                <div>
                  <label for="ticketCheckedInAt" class="block text-sm font-semibold text-slate-700 mb-2">Checked In At</label>
                  <input 
                    type="datetime-local" 
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                    id="ticketCheckedInAt" 
                    v-model="ticketForm.checkedInAt"
                    :disabled="!ticketForm.checkedIn"
                  >
                </div>
              </div>

              <!-- Accessory Pickup Status -->
              <h6 class="text-sm font-bold text-slate-900 uppercase tracking-wider pt-2">Accessory Pickup (Kit)</h6>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div class="flex items-center gap-3 h-[42px]">
                  <input 
                    type="checkbox" 
                    class="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                    id="ticketAccessoryCollected" 
                    v-model="ticketForm.accessoryCollected"
                    @change="onAccessoryCollectedChange"
                  >
                  <label class="text-sm font-semibold text-slate-700 flex items-center gap-2" for="ticketAccessoryCollected">
                    Kit Picked Up
                    <span v-if="ticketForm.accessoryCollected" class="text-primary-500">
                      <i class="fas fa-box"></i>
                    </span>
                  </label>
                </div>
                <div>
                  <label for="ticketAccessoryCollectedAt" class="block text-sm font-semibold text-slate-700 mb-2">Picked Up At</label>
                  <input 
                    type="datetime-local" 
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                    id="ticketAccessoryCollectedAt" 
                    v-model="ticketForm.accessoryCollectedAt"
                    :disabled="!ticketForm.accessoryCollected"
                  >
                </div>
              </div>
              <div>
                <label for="ticketAccessoryCollectedNotes" class="block text-sm font-semibold text-slate-700 mb-2">Pickup Notes</label>
                <textarea 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="ticketAccessoryCollectedNotes" 
                  v-model="ticketForm.accessoryCollectedNotes" 
                  rows="2"
                  placeholder="Enter any observations about the kit pickup..."
                ></textarea>
              </div>
            </div>
          </form>
        </div>
        <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
          <button class="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition" @click="isTicketModalOpen = false">Cancel</button>
          <button class="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-primary-500 transition disabled:opacity-60" @click="saveTicket" :disabled="isLoading">
            {{ isLoading ? 'Saving...' : 'Save Ticket' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Batch Create Modal -->
    <div v-if="isBatchModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" @click.self="isBatchModalOpen = false">
      <div class="w-full max-w-2xl rounded-3xl bg-white shadow-xl border border-slate-100 overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <h5 class="text-lg font-semibold text-slate-900">Batch Create Tickets</h5>
          <button class="text-slate-400 hover:text-slate-600 transition p-2 rounded-full hover:bg-slate-100" @click="isBatchModalOpen = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="p-6 max-h-[70vh] overflow-y-auto">
          <form class="space-y-4" @submit.prevent="saveBatchTickets">
            <div>
              <label for="batchDescription" class="block text-sm font-semibold text-slate-700 mb-2">Description *</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchDescription" 
                v-model="batchForm.description" 
                required
              >
            </div>
            <div>
              <label for="batchPrice" class="block text-sm font-semibold text-slate-700 mb-2">Price per ticket *</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500 text-sm">$</span>
                <input 
                  type="number" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="batchPrice" 
                  v-model="batchForm.price" 
                  step="0.01" 
                  min="0"
                  required
                >
              </div>
            </div>
            <div>
              <label for="batchQuantity" class="block text-sm font-semibold text-slate-700 mb-2">{{ batchForm.table ? 'Seats at this table' : 'Quantity' }} *</label>
              <input 
                type="number" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchQuantity" 
                v-model="batchForm.quantity" 
                min="1" 
                max="100"
                required
              >
              <p class="mt-2 text-xs text-slate-500">Create between 1 and 100 tickets at once</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="batchLocation" class="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                <input 
                  type="text" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="batchLocation" 
                  v-model="batchForm.location"
                >
              </div>
              <div>
                <label for="batchTable" class="block text-sm font-semibold text-slate-700 mb-2">Table</label>
                <input 
                  type="number" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="batchTable" 
                  v-model="batchForm.table" 
                  min="1"
                >
              </div>
            </div>
            <div>
              <label for="batchBuyer" class="block text-sm font-semibold text-slate-700 mb-2">Buyer</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchBuyer" 
                v-model="batchForm.buyer"
              >
            </div>
            <div>
              <label for="batchBuyerDocument" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Document</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchBuyerDocument" 
                v-model="batchForm.buyerDocument"
              >
            </div>
            <div>
              <label for="batchBuyerEmail" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Email</label>
              <input 
                type="email" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchBuyerEmail" 
                v-model="batchForm.buyerEmail"
              >
            </div>
            <div>
              <label for="batchBuyerPhone" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Phone</label>
              <input 
                type="tel" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchBuyerPhone" 
                v-model="batchForm.buyerPhone"
              >
            </div>
            <div>
              <label for="batchOrder" class="block text-sm font-semibold text-slate-700 mb-2">Order</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchOrder" 
                v-model="batchForm.order"
              >
            </div>
            <div>
              <label for="batchSalesEndDateTime" class="block text-sm font-semibold text-slate-700 mb-2">Sales End Date & Time</label>
              <input 
                type="datetime-local" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                id="batchSalesEndDateTime" 
                v-model="batchForm.salesEndDateTime"
              >
              <p class="mt-2 text-xs text-slate-500">Optional: Set when ticket sales should end (applies to all tickets)</p>
            </div>
          </form>
        </div>
        <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
          <button class="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition" @click="isBatchModalOpen = false">Cancel</button>
          <button class="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-sky-600 transition disabled:opacity-60" @click="saveBatchTickets" :disabled="isLoading">
            {{ isLoading ? 'Creating...' : `Create ${batchForm.quantity || 0} Tickets` }}
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Edit Modal -->
    <div v-if="isBulkEditModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" @click.self="isBulkEditModalOpen = false">
      <div class="w-full max-w-2xl rounded-3xl bg-white shadow-xl border border-slate-100 overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <h5 class="text-lg font-semibold text-slate-900">Bulk Edit {{ selectedTicketIds.length }} Ticket(s)</h5>
          <button class="text-slate-400 hover:text-slate-600 transition p-2 rounded-full hover:bg-slate-100" @click="isBulkEditModalOpen = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="p-6 max-h-[70vh] overflow-y-auto">
          <div class="rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-sky-700 flex items-start gap-3 mb-6">
            <i class="fas fa-info-circle text-sky-500 text-lg mt-0.5"></i>
            <p>Fill in fields to update them, or check "Clear" to set them as empty.</p>
          </div>
          <form class="space-y-4" @submit.prevent="saveBulkEdit">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="bulkLocation" class="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                <input 
                  type="text" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                  id="bulkLocation" 
                  v-model="bulkEditForm.location"
                  :disabled="bulkEditForm.clearLocation"
                  placeholder="Leave empty to skip"
                >
                <div class="flex items-center gap-2 mt-2">
                  <input 
                    type="checkbox" 
                    class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                    id="clearLocation" 
                    v-model="bulkEditForm.clearLocation"
                  >
                  <label class="text-xs text-slate-500 font-medium" for="clearLocation">
                    Clear this field
                  </label>
                </div>
              </div>
              <div>
                <label for="bulkTable" class="block text-sm font-semibold text-slate-700 mb-2">Table</label>
                <input 
                  type="number" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                  id="bulkTable" 
                  v-model="bulkEditForm.table" 
                  min="1"
                  :disabled="bulkEditForm.clearTable"
                  placeholder="Leave empty to skip"
                >
                <div class="flex items-center gap-2 mt-2">
                  <input 
                    type="checkbox" 
                    class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                    id="clearTable" 
                    v-model="bulkEditForm.clearTable"
                  >
                  <label class="text-xs text-slate-500 font-medium" for="clearTable">
                    Clear this field
                  </label>
                </div>
              </div>
            </div>
            <div>
              <label for="bulkOrder" class="block text-sm font-semibold text-slate-700 mb-2">Order</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                id="bulkOrder" 
                v-model="bulkEditForm.order"
                :disabled="bulkEditForm.clearOrder"
                placeholder="Leave empty to skip"
              >
              <div class="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="clearOrder" 
                  v-model="bulkEditForm.clearOrder"
                >
                <label class="text-xs text-slate-500 font-medium" for="clearOrder">
                  Clear this field
                </label>
              </div>
            </div>
            <div>
              <label for="bulkBuyer" class="block text-sm font-semibold text-slate-700 mb-2">Buyer</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                id="bulkBuyer" 
                v-model="bulkEditForm.buyer"
                :disabled="bulkEditForm.clearBuyer"
                placeholder="Leave empty to skip"
              >
              <div class="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="clearBuyer" 
                  v-model="bulkEditForm.clearBuyer"
                >
                <label class="text-xs text-slate-500 font-medium" for="clearBuyer">
                  Clear this field
                </label>
              </div>
            </div>
            <div>
              <label for="bulkBuyerDocument" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Document</label>
              <input 
                type="text" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                id="bulkBuyerDocument" 
                v-model="bulkEditForm.buyerDocument"
                :disabled="bulkEditForm.clearBuyerDocument"
                placeholder="Leave empty to skip"
              >
              <div class="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="clearBuyerDocument" 
                  v-model="bulkEditForm.clearBuyerDocument"
                >
                <label class="text-xs text-slate-500 font-medium" for="clearBuyerDocument">
                  Clear this field
                </label>
              </div>
            </div>
            <div>
              <label for="bulkBuyerEmail" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Email</label>
              <input 
                type="email" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                id="bulkBuyerEmail" 
                v-model="bulkEditForm.buyerEmail"
                :disabled="bulkEditForm.clearBuyerEmail"
                placeholder="Leave empty to skip"
              >
              <div class="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="clearBuyerEmail" 
                  v-model="bulkEditForm.clearBuyerEmail"
                >
                <label class="text-xs text-slate-500 font-medium" for="clearBuyerEmail">
                  Clear this field
                </label>
              </div>
            </div>
            <div>
              <label for="bulkBuyerPhone" class="block text-sm font-semibold text-slate-700 mb-2">Buyer Phone</label>
              <input 
                type="tel" 
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50" 
                id="bulkBuyerPhone" 
                v-model="bulkEditForm.buyerPhone"
                :disabled="bulkEditForm.clearBuyerPhone"
                placeholder="Leave empty to skip"
              >
              <div class="flex items-center gap-2 mt-2">
                <input 
                  type="checkbox" 
                  class="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="clearBuyerPhone" 
                  v-model="bulkEditForm.clearBuyerPhone"
                >
                <label class="text-xs text-slate-500 font-medium" for="clearBuyerPhone">
                  Clear this field
                </label>
              </div>
            </div>
            
            <div class="space-y-4 pt-4 border-t border-slate-100">
              <h6 class="text-sm font-bold text-slate-900 uppercase tracking-wider">Check-in Status</h6>
              <div class="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  class="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="bulkCheckedIn" 
                  v-model="bulkEditForm.checkedIn"
                >
                <label class="text-sm font-semibold text-slate-700" for="bulkCheckedIn">
                  Mark as Checked In
                </label>
              </div>
              <div v-if="bulkEditForm.checkedIn">
                <label for="bulkCheckedInAt" class="block text-sm font-semibold text-slate-700 mb-2">Checked In At</label>
                <input 
                  type="datetime-local" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="bulkCheckedInAt" 
                  v-model="bulkEditForm.checkedInAt"
                >
                <p class="mt-2 text-xs text-slate-500">Leave empty to use current date/time</p>
              </div>
            </div>

            <div class="space-y-4 pt-4 border-t border-slate-100">
              <h6 class="text-sm font-bold text-slate-900 uppercase tracking-wider">Accessory Pickup Status (Kit)</h6>
              <div class="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  class="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" 
                  id="bulkAccessoryCollected" 
                  v-model="bulkEditForm.accessoryCollected"
                >
                <label class="text-sm font-semibold text-slate-700" for="bulkAccessoryCollected">
                  Mark as Kit Picked Up
                </label>
              </div>
              <div v-if="bulkEditForm.accessoryCollected">
                <label for="bulkAccessoryCollectedAt" class="block text-sm font-semibold text-slate-700 mb-2">Picked Up At</label>
                <input 
                  type="datetime-local" 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="bulkAccessoryCollectedAt" 
                  v-model="bulkEditForm.accessoryCollectedAt"
                >
                <p class="mt-2 text-xs text-slate-500">Leave empty to use current date/time</p>
              </div>
              <div>
                <label for="bulkAccessoryCollectedNotes" class="block text-sm font-semibold text-slate-700 mb-2">Pickup Notes</label>
                <textarea 
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 shadow-sm transition focus:border-primary-500 focus:ring-primary-500" 
                  id="bulkAccessoryCollectedNotes" 
                  v-model="bulkEditForm.accessoryCollectedNotes" 
                  rows="2"
                  placeholder="Leave empty to skip"
                ></textarea>
              </div>
            </div>
          </form>
        </div>
        <div class="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
          <button class="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition" @click="isBulkEditModalOpen = false">Cancel</button>
          <button class="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-primary-500 transition disabled:opacity-60" @click="saveBulkEdit" :disabled="isLoading">
            {{ isLoading ? 'Updating...' : `Update ${selectedTicketIds.length} Ticket(s)` }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useApi } from '@/composables/useApi'
import { useUser } from '@/composables/useUser'
import { formatDateTimeLocalInput, serializeDateTimeLocalInput } from '@/utils/dateTime'
import TicketStatusAction from '@/components/TicketStatusAction.vue'
import { ticketStatusActions, useTicketStatusActions } from '@/composables/useTicketStatusActions'

// Props and route
const route = useRoute()
const eventId = computed(() => route.params.id)
const publicLandingUrl = computed(() => (event.value?.publicHash ? `/event/${event.value.publicHash}` : ''))

// Composables
const { isLoading, error, get, post, put, delete: deleteApi } = useApi()
const { runAction, pending: pendingTicketAction, isPending: isTicketActionPending, rowErrors, groupErrors } =
  useTicketStatusActions(eventId)
const { get: getPrintableTicket } = useApi()
const { isAuthenticated } = useUser()

// Data
const event = ref(null)
const tickets = ref([])
const stats = ref(null)
const isLoadingEvent = ref(false)
const isLoadingTickets = ref(false)
const isEditingTicket = ref(false)
const currentTicketId = ref(null)
const isResending = ref(false)
const searchValue = ref('')
const selectedTable = ref(null)
const orderFilter = ref('')
const selectedTicketIds = ref([])
const ticketActionModes = Object.keys(ticketStatusActions)
const collectedTicketCount = computed(() => tickets.value.filter(ticket => ticket.accessoryCollected).length)
const printingTicketIds = ref(new Set())
const ticketPrintErrors = ref({})
const ticketGroups = ref([])
const ticketGroupsExpanded = ref(true)
const currentGroupId = ref(null)

// Sorting state
const sortKey = ref('identificationNumber')
const sortOrder = ref('asc')
const ticketColumns = [
  { key: 'buyer', label: 'Buyer name' },
  { key: 'identificationNumber', label: 'Ticket #' },
  { key: 'table', label: 'Table / Location' },
  { key: 'checkedIn', label: 'Check-in' },
  { key: 'accessoryCollected', label: 'Kit pickup' },
  { key: 'order', label: 'Order #' }
]
const search = computed(() => searchValue.value.trim().toLowerCase())
const isOrderSearch = computed(() => Boolean(search.value || orderFilter.value.trim()))

// Filtering and Sorting Logic
const registeredTables = computed(() => {
  const tables = tickets.value.map(ticket => ticket.table).filter(table => Number.isInteger(table))
  return [...new Set(tables)].sort((a, b) => a - b)
})

watch(registeredTables, tables => {
  if (selectedTable.value !== null && !tables.includes(selectedTable.value)) {
    selectedTable.value = null
  }
})

watch([selectedTable, orderFilter, search], () => {
  selectedTicketIds.value = []
  ticketActionModes.forEach(mode => delete groupErrors[mode].selection)
})

const matchedTickets = computed(() => {
  const order = orderFilter.value.trim().toLowerCase()
  const matchingTickets = selectedTable.value === null && !order
    ? tickets.value
    : tickets.value.filter(ticket =>
        (selectedTable.value === null || ticket.table === selectedTable.value) &&
        (!order || ticket.order?.toLowerCase().includes(order))
      )
  if (!search.value) return matchingTickets

  const term = search.value
  const searchDigits = term.replace(/\D/g, '')
  if (/^#\d+$/.test(term)) {
    return matchingTickets.filter(ticket => ticket.identificationNumber === Number(term.slice(1)))
  }
  return matchingTickets.filter(ticket => {
    const buyerDocument = ticket.buyerDocument || ''
    return (
      ticket.description?.toLowerCase().includes(term) ||
      ticket.location?.toLowerCase().includes(term) ||
      ticket.buyer?.toLowerCase().includes(term) ||
      buyerDocument.toLowerCase().includes(term) ||
      (searchDigits && buyerDocument.replace(/\D/g, '').includes(searchDigits)) ||
      ticket.buyerEmail?.toLowerCase().includes(term) ||
      ticket.buyerPhone?.toLowerCase().includes(term) ||
      ticket.order?.toLowerCase().includes(term) ||
      ticket.id?.toString().includes(term) ||
      ticket.identificationNumber?.toString().includes(term)
    )
  })
})

const matchingTicketIds = computed(() => new Set(matchedTickets.value.map(ticket => ticket.id)))
const filteredTickets = computed(() => {
  if (!isOrderSearch.value) return matchedTickets.value

  const matchedOrders = new Set(matchedTickets.value.map(ticket => ticket.order).filter(Boolean))
  return tickets.value.filter(ticket => matchingTicketIds.value.has(ticket.id) || matchedOrders.has(ticket.order))
})

const sortedTickets = computed(() => {
  const temp = [...filteredTickets.value]
  temp.sort((a, b) => {
    let valA = a[sortKey.value]
    let valB = b[sortKey.value]
    
    if (valA === null || valA === undefined) valA = ''
    if (valB === null || valB === undefined) valB = ''
    
    if (typeof valA === 'string') valA = valA.toLowerCase()
    if (typeof valB === 'string') valB = valB.toLowerCase()
    
    if (valA < valB) return sortOrder.value === 'asc' ? -1 : 1
    if (valA > valB) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })
  return temp
})

const ticketRowGroups = computed(() => {
  if (!isOrderSearch.value) return [{ key: 'all-tickets', tickets: sortedTickets.value }]

  const groups = new Map()
  for (const ticket of sortedTickets.value) {
    const key = ticket.order ? `order:${ticket.order}` : `ticket:${ticket.id}`
    if (!groups.has(key)) groups.set(key, { key, order: ticket.order, tickets: [] })
    groups.get(key).tickets.push(ticket)
  }
  return [...groups.values()].map(group => ({
    ...group,
    hasUnmatchedTickets: group.tickets.some(ticket => !matchingTicketIds.value.has(ticket.id))
  }))
})

const isPartialOrderMatch = (group, ticket) => group.hasUnmatchedTickets && matchingTicketIds.value.has(ticket.id)

const selectedPendingTicketIds = computed(() => {
  const selectedIds = new Set(selectedTicketIds.value)
  const selectedTickets = sortedTickets.value.filter(ticket => selectedIds.has(ticket.id))
  return Object.fromEntries(ticketActionModes.map(mode => [
    mode,
    selectedTickets.filter(ticket => !ticket[ticketStatusActions[mode].status]).map(ticket => ticket.id)
  ]))
})

const applyTicketAction = async (mode, ticketIds, groupKey) => {
  const updatedTickets = await runAction(mode, ticketIds, groupKey)
  if (!updatedTickets) return

  const { status, timestamp } = ticketStatusActions[mode]
  const updates = new Map(updatedTickets.map(ticket => [ticket.id, ticket]))
  tickets.value = tickets.value.map(ticket => {
    const update = updates.get(ticket.id)
    return update ? { ...ticket, [status]: update[status], [timestamp]: update[timestamp] } : ticket
  })
  selectedTicketIds.value = selectedTicketIds.value.filter(id => !updates.has(id))
  if (mode === 'checkin') await loadStats()
}

const runSelectedTicketAction = (mode) => {
  const ticketIds = selectedPendingTicketIds.value[mode]
  if (ticketIds.length && confirm(ticketStatusActions[mode].confirm(ticketIds.length))) {
    return applyTicketAction(mode, ticketIds, 'selection')
  }
}

const closeTicketActions = (event) => {
  const details = event.currentTarget.closest('details')
  details.open = false
  details.querySelector('summary').focus()
}

const isTicketBuyerConfirmed = (ticket) => {
  return Boolean(ticket?.buyer && ticket?.buyerDocument && ticket?.buyerEmail)
}

const getOrderTickets = (orderId, eventId) => {
  if (!orderId) return []
  return tickets.value.filter((ticket) => ticket.order === orderId && ticket.eventId === eventId)
}

const isOrderConfirmed = (orderId, eventId) => {
  const orderTickets = getOrderTickets(orderId, eventId)
  return orderTickets.length > 0 && orderTickets.every(isTicketBuyerConfirmed)
}

const canSendConfirmationEmail = (ticket) => {
  return Boolean(ticket?.order && ticket?.buyerEmail && !isOrderConfirmed(ticket.order, ticket.eventId))
}

const canResendTicketEmail = (ticket) => {
  return isTicketBuyerConfirmed(ticket)
}

const isSoldTicket = (ticket) => {
  return Boolean(ticket?.order)
}

const canShowEmailAction = (ticket) => {
  return canSendConfirmationEmail(ticket) || canResendTicketEmail(ticket)
}

const getEmailActionTitle = (ticket) => {
  if (canSendConfirmationEmail(ticket)) {
    return 'Resend confirmation email'
  }

  return 'Resend ticket email'
}

const sortBy = (key) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

const formatCurrency = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return ''
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value))
}

// Select All Logic
const isAllSelected = computed(() => {
  return sortedTickets.value.length > 0 && selectedTicketIds.value.length === sortedTickets.value.length
})

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedTicketIds.value = []
  } else {
    selectedTicketIds.value = sortedTickets.value.map(t => t.id)
  }
}

// Modal States
const isTicketModalOpen = ref(false)
const isBatchModalOpen = ref(false)
const isBulkEditModalOpen = ref(false)
const isGroupModalOpen = ref(false)

// Forms
const ticketForm = reactive({
  description: '',
  location: '',
  table: null,
  price: 0,
  buyer: '',
  buyerDocument: '',
  buyerEmail: '',
  buyerPhone: '',
  order: '',
  salesEndDateTime: '',
  checkedIn: false,
  checkedInAt: '',
  accessoryCollected: false,
  accessoryCollectedAt: '',
  accessoryCollectedNotes: ''
})

const batchForm = reactive({
  description: '',
  location: '',
  table: null,
  price: 0,
  quantity: 1,
  buyer: '',
  buyerDocument: '',
  buyerEmail: '',
  buyerPhone: '',
  order: '',
  salesEndDateTime: ''
})

const bulkEditForm = reactive({
  location: '',
  table: '',
  order: '',
  buyer: '',
  buyerDocument: '',
  buyerEmail: '',
  buyerPhone: '',
  checkedIn: false,
  checkedInAt: '',
  accessoryCollected: false,
  accessoryCollectedAt: '',
  accessoryCollectedNotes: '',
  clearLocation: false,
  clearTable: false,
  clearOrder: false,
  clearBuyer: false,
  clearBuyerDocument: false,
  clearBuyerEmail: false,
  clearBuyerPhone: false
})

const groupForm = reactive({
  description: '',
  salesDescription: '',
  tables: '',
  checkoutUrl: '',
  productId: null,
  color: '#94a3b8',
  active: true,
  unitCount: 0,
  pricingType: 'period',
  pricingTiers: []
})

// Headers are now handled directly in the template

// REMOVED: Bootstrap modals

// Load event data
const loadEvent = async () => {
  try {
    isLoadingEvent.value = true
    const data = await get(`/api/events/${eventId.value}`)
    
    if (data.success && data.event) {
      event.value = data.event
    } else {
      event.value = null
    }
  } catch (err) {
    console.error('Failed to load event:', err)
    event.value = null
  } finally {
    isLoadingEvent.value = false
  }
}

// Load tickets
const loadTickets = async () => {
  try {
    isLoadingTickets.value = true
    const data = await get(`/api/events/${eventId.value}/tickets`)
    
    tickets.value = data.tickets || []
    error.value = null
  } catch (err) {
    console.error('Failed to load tickets:', err)
    tickets.value = []
    error.value = err.message || 'Failed to load tickets'
  } finally {
    isLoadingTickets.value = false
  }
}

// Load statistics
const loadStats = async () => {
  try {
    const data = await get(`/api/events/${eventId.value}/tickets/stats`)
    stats.value = data.stats || null
  } catch (err) {
    console.error('Failed to load stats:', err)
    stats.value = null
  }
}

const loadGroups = async () => {
  try {
    const data = await get(`/api/events/${eventId.value}/groups`)
    ticketGroups.value = data.groups || []
  } catch (err) {
    console.error('Failed to load ticket groups:', err)
    ticketGroups.value = []
  }
}

// Show create modal
const showCreateModal = () => {
  isEditingTicket.value = false
  currentTicketId.value = null
  resetTicketForm()
  isTicketModalOpen.value = true
}

// Show batch create modal
const showBatchCreateModal = () => {
  resetBatchForm()
  isBatchModalOpen.value = true
}

const toDateTimeLocalValue = (value) => {
  return formatDateTimeLocalInput(value)
}

const mapPricingTierForm = (tier = {}, defaultType = 'period') => ({
  name: tier.name || '',
  type: tier.type || defaultType,
  startDateTime: toDateTimeLocalValue(tier.startDateTime),
  endDateTime: toDateTimeLocalValue(tier.endDateTime),
  quantity: tier.quantity ?? 1,
  price: tier.price ?? 0
})

const addPricingTier = () => {
  groupForm.pricingTiers.push(mapPricingTierForm({}, groupForm.pricingType))
}

const applyPricingType = () => {
  groupForm.pricingTiers.forEach((tier) => {
    tier.type = groupForm.pricingType
  })
}

const removePricingTier = (index) => {
  groupForm.pricingTiers.splice(index, 1)
}

const batchUnit = computed(() => groupForm.tables ? 'table' : 'ticket')
const configuredBatchQuantity = computed(() => groupForm.pricingTiers.reduce(
  (total, tier) => total + (Number.isFinite(Number(tier.quantity)) ? Number(tier.quantity) : 0),
  0
))

const batchQuantitiesArePositiveIntegers = computed(() => (
  groupForm.pricingType !== 'quantity' || groupForm.pricingTiers.every((tier) => (
    Number.isInteger(Number(tier.quantity)) && Number(tier.quantity) > 0
  ))
))

const batchQuantityExceedsInventory = computed(() => (
  groupForm.pricingType === 'quantity' && configuredBatchQuantity.value > groupForm.unitCount
))

const batchQuantityIsValid = computed(() => (
  batchQuantitiesArePositiveIntegers.value && !batchQuantityExceedsInventory.value
))

const batchPriceIsValid = (tier) => {
  if (tier.price === '' || tier.price === null || tier.price === undefined) return false
  const price = Number(tier.price)
  return Number.isFinite(price) && price >= 0
}

const periodBatchEndsAfterStart = (tier) => {
  if (!tier.startDateTime || !tier.endDateTime) return false
  const start = new Date(tier.startDateTime).getTime()
  const end = new Date(tier.endDateTime).getTime()
  return Number.isFinite(start) && Number.isFinite(end) && end > start
}

const periodBatchesOverlap = computed(() => {
  if (groupForm.pricingType !== 'period') return false

  const periods = groupForm.pricingTiers
    .filter((tier) => periodBatchEndsAfterStart(tier))
    .map((tier) => ({
      start: new Date(tier.startDateTime).getTime(),
      end: new Date(tier.endDateTime).getTime()
    }))
    .sort((a, b) => a.start - b.start)

  return periods.some((period, index) => index > 0 && period.start < periods[index - 1].end)
})

const isValidCheckoutUrl = computed(() => {
  const value = String(groupForm.checkoutUrl || '').trim()
  if (!value) return true

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
})

const isValidProductId = computed(() => {
  if (event.value?.saleMode === 'checkout') return true
  const productId = Number(groupForm.productId)
  return Number.isInteger(productId) && productId > 0
})

const isValidGroupColor = computed(() => /^#[0-9A-Fa-f]{6}$/.test(String(groupForm.color || '').trim()))

const groupValidationErrors = computed(() => {
  const validationErrors = []

  if (!String(groupForm.description || '').trim()) validationErrors.push('Group name is required')
  if (String(groupForm.salesDescription || '').length > 500) validationErrors.push('Buyer description is too long')
  if (!isValidCheckoutUrl.value) validationErrors.push('Checkout URL is invalid')
  if (!isValidProductId.value) validationErrors.push('Product ID is invalid')
  if (!isValidGroupColor.value) validationErrors.push('Group color is invalid')

  groupForm.pricingTiers.forEach((tier, index) => {
    const batchLabel = `Batch ${index + 1}`
    if (!String(tier.name || '').trim()) validationErrors.push(`${batchLabel} name is required`)
    if (!batchPriceIsValid(tier)) validationErrors.push(`${batchLabel} price is invalid`)

    if (groupForm.pricingType === 'period') {
      if (!tier.startDateTime) validationErrors.push(`${batchLabel} start datetime is required`)
      if (!tier.endDateTime) validationErrors.push(`${batchLabel} end datetime is required`)
      if (tier.startDateTime && tier.endDateTime && !periodBatchEndsAfterStart(tier)) {
        validationErrors.push(`${batchLabel} period is invalid`)
      }
    }
  })

  if (!batchQuantitiesArePositiveIntegers.value) validationErrors.push('Batch quantities are invalid')
  if (batchQuantityExceedsInventory.value) validationErrors.push('Batch quantities exceed available inventory')
  if (periodBatchesOverlap.value) validationErrors.push('Batch periods overlap')

  return validationErrors
})

const isGroupFormValid = computed(() => groupValidationErrors.value.length === 0)

const editGroup = (group) => {
  currentGroupId.value = group.id
  const pricingType = group.pricingTiers?.[0]?.type || 'period'
  Object.assign(groupForm, {
    description: group.description || '',
    salesDescription: group.salesDescription || '',
    tables: group.tables?.length ? group.tables.join(', ') : '',
    checkoutUrl: group.checkoutUrl || '',
    productId: group.productId || null,
    color: group.color || '#94a3b8',
    active: group.active !== false,
    unitCount: group.unitCount ?? group.ticketCount ?? 0,
    pricingType,
    pricingTiers: (group.pricingTiers || []).map((tier) => mapPricingTierForm(tier, pricingType))
  })
  isGroupModalOpen.value = true
}

const saveGroup = async () => {
  if (!currentGroupId.value) {
    error.value = 'Ticket group not found'
    return
  }

  if (!isGroupFormValid.value) {
    error.value = 'Correct the validation issues in the ticket group before saving'
    return
  }

  try {
    await put(`/api/events/${eventId.value}/groups/${currentGroupId.value}`, {
      salesDescription: groupForm.salesDescription.trim(),
      checkoutUrl: groupForm.checkoutUrl.trim(),
      productId: groupForm.productId,
      color: groupForm.color.trim(),
      active: groupForm.active,
      pricingTiers: groupForm.pricingTiers.map((tier) => ({
        name: tier.name.trim(),
        type: groupForm.pricingType,
        startDateTime: groupForm.pricingType === 'period' ? serializeDateTimeLocalInput(tier.startDateTime) : null,
        endDateTime: groupForm.pricingType === 'period' ? serializeDateTimeLocalInput(tier.endDateTime) : null,
        quantity: groupForm.pricingType === 'quantity' ? tier.quantity : null,
        price: tier.price
      }))
    })

    isGroupModalOpen.value = false
    currentGroupId.value = null
    Object.assign(groupForm, { description: '', salesDescription: '', tables: '', checkoutUrl: '', productId: null, color: '#94a3b8', active: true, unitCount: 0, pricingType: 'period', pricingTiers: [] })
    await loadGroups()
    error.value = null
  } catch (err) {
    console.error('Failed to save ticket group:', err)
    error.value = err.message || 'Failed to save ticket group'
  }
}

const csvColumns = [
  { key: 'id', label: 'id' },
  { key: 'eventId', label: 'eventId' },
  { key: 'description', label: 'description' },
  { key: 'identificationNumber', label: 'identificationNumber' },
  { key: 'location', label: 'location' },
  { key: 'table', label: 'table' },
  { key: 'price', label: 'price' },
  { key: 'order', label: 'order' },
  { key: 'buyer', label: 'buyer' },
  { key: 'buyerDocument', label: 'buyerDocument' },
  { key: 'buyerEmail', label: 'buyerEmail' },
  { key: 'buyerPhone', label: 'buyerPhone' },
  { key: 'salesEndDateTime', label: 'salesEndDateTime' },
  { key: 'checkedIn', label: 'checkedIn' },
  { key: 'checkedInAt', label: 'checkedInAt' },
  { key: 'accessoryCollected', label: 'accessoryCollected' },
  { key: 'accessoryCollectedAt', label: 'accessoryCollectedAt' },
  { key: 'accessoryCollectedNotes', label: 'accessoryCollectedNotes' },
  { key: 'created_at', label: 'created_at' },
  { key: 'updated_at', label: 'updated_at' }
]

const normalizeCsvValue = (value) => {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

const escapeCsvValue = (value) => {
  const stringValue = normalizeCsvValue(value)
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

const sanitizeFilename = (value) => {
  if (!value) return 'event'
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const exportTicketsCsv = () => {
  const rows = sortedTickets.value
  if (!rows.length) return

  const header = csvColumns.map(col => col.label).join(',')
  const lines = rows.map(row => {
    return csvColumns.map(col => escapeCsvValue(row[col.key])).join(',')
  })

  const csvContent = [header, ...lines].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const eventLabel = event.value?.title || event.value?.name || `event-${eventId.value}`
  const safeName = sanitizeFilename(eventLabel)
  const dateStamp = new Date().toISOString().slice(0, 10)
  const filename = `${safeName}-tickets-${dateStamp}.csv`

  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Edit ticket
const editTicket = (ticket) => {
  isEditingTicket.value = true
  currentTicketId.value = ticket.id
  
  // Populate form
  Object.assign(ticketForm, {
    description: ticket.description || '',
    location: ticket.location || '',
    table: ticket.table || null,
    price: ticket.price || 0,
    buyer: ticket.buyer || '',
    buyerDocument: ticket.buyerDocument || '',
    buyerEmail: ticket.buyerEmail || '',
    buyerPhone: ticket.buyerPhone || '',
    order: ticket.order || '',
    salesEndDateTime: formatDateTimeLocalInput(ticket.salesEndDateTime),
    checkedIn: ticket.checkedIn || false,
    checkedInAt: formatDateTimeLocalInput(ticket.checkedInAt),
    accessoryCollected: ticket.accessoryCollected || false,
    accessoryCollectedAt: formatDateTimeLocalInput(ticket.accessoryCollectedAt),
    accessoryCollectedNotes: ticket.accessoryCollectedNotes || ''
  })
  
  isTicketModalOpen.value = true
}

// Save ticket
const saveTicket = async () => {
  if (!ticketForm.description || !ticketForm.price) {
    error.value = 'Description and price are required'
    return
  }
  
  try {
    const payload = {
      ...ticketForm,
      salesEndDateTime: serializeDateTimeLocalInput(ticketForm.salesEndDateTime),
      checkedInAt: serializeDateTimeLocalInput(ticketForm.checkedInAt),
      accessoryCollectedAt: serializeDateTimeLocalInput(ticketForm.accessoryCollectedAt)
    }

    let result
    if (isEditingTicket.value) {
      result = await put(`/api/tickets/${currentTicketId.value}`, payload)
    } else {
      result = await post(`/api/events/${eventId.value}/tickets`, payload)
    }
    
    console.log('Ticket saved:', result)
    
    // Close modal and reload
    isTicketModalOpen.value = false
    resetTicketForm()
    await loadTickets()
    await loadGroups()
    await loadStats()
    
    error.value = null
  } catch (err) {
    console.error('Failed to save ticket:', err)
    error.value = err.message || 'Failed to save ticket'
  }
}

// Save batch tickets
const saveBatchTickets = async () => {
  if (!batchForm.description || !batchForm.price || !batchForm.quantity) {
    error.value = 'Description, price, and quantity are required'
    return
  }
  
  try {
    const result = await post(`/api/events/${eventId.value}/tickets/batch`, {
      ...batchForm,
      salesEndDateTime: serializeDateTimeLocalInput(batchForm.salesEndDateTime)
    })
    console.log('Batch tickets created:', result)
    
    // Close modal and reload
    isBatchModalOpen.value = false
    resetBatchForm()
    await loadTickets()
    await loadGroups()
    await loadStats()
    
    error.value = null
  } catch (err) {
    console.error('Failed to create batch tickets:', err)
    error.value = err.message || 'Failed to create tickets'
  }
}

// Resend email for a ticket
const resendEmail = async (ticket) => {
  if (!ticket.buyerEmail) {
    error.value = 'Ticket does not have a buyer email'
    return
  }
  
  if (!confirm(`Resend email to ${ticket.buyerEmail}?`)) {
    return
  }
  
  try {
    isResending.value = true
    const result = await post(`/api/tickets/${ticket.id}/resend-email`, {})
    
    if (result.success) {
      alert(`Email successfully sent to ${ticket.buyerEmail}!`)
    }
    
    error.value = null
  } catch (err) {
    console.error('Failed to resend email:', err)
    error.value = err.message || 'Failed to resend email'
    alert(`Failed to resend email: ${err.message}`)
  } finally {
    isResending.value = false
  }
}

const resendConfirmationEmail = async (ticket) => {
  if (!ticket.buyerEmail) {
    error.value = 'Ticket does not have a buyer email'
    return
  }

  if (!confirm(`Resend confirmation email to ${ticket.buyerEmail}?`)) {
    return
  }

  try {
    isResending.value = true
    const result = await post(`/api/tickets/${ticket.id}/resend-confirmation-email`, {})

    if (result.success) {
      alert(`Confirmation email successfully sent to ${ticket.buyerEmail}!`)
    }

    error.value = null
  } catch (err) {
    console.error('Failed to resend confirmation email:', err)
    error.value = err.message || 'Failed to resend confirmation email'
    alert(`Failed to resend confirmation email: ${err.message}`)
  } finally {
    isResending.value = false
  }
}

const sendTicketEmailAction = async (ticket) => {
  if (canSendConfirmationEmail(ticket)) {
    await resendConfirmationEmail(ticket)
    return
  }

  await resendEmail(ticket)
}

const printTicket = async (ticket) => {
  if (!isSoldTicket(ticket) || printingTicketIds.value.has(ticket.id)) return

  delete ticketPrintErrors.value[ticket.id]
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    ticketPrintErrors.value[ticket.id] = 'Allow pop-ups to open the ticket PDF.'
    return
  }

  printWindow.opener = null
  printWindow.document.title = `Ticket #${ticket.identificationNumber}`
  printWindow.document.body.textContent = 'Preparing ticket PDF…'
  printingTicketIds.value.add(ticket.id)

  let previewUrl
  try {
    const pdf = await getPrintableTicket(`/api/tickets/${ticket.id}/printable`, { responseType: 'blob' })
    if (pdf.type !== 'application/pdf') throw new Error('Could not open the ticket PDF. Try again.')
    if (printWindow.closed) return

    previewUrl = URL.createObjectURL(pdf)
    printWindow.location.replace(previewUrl)
    const checkPreview = window.setInterval(() => {
      if (printWindow.closed) {
        window.clearInterval(checkPreview)
        URL.revokeObjectURL(previewUrl)
      }
    }, 1000)
  } catch (err) {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    printWindow.close()
    ticketPrintErrors.value[ticket.id] = err.message || 'Could not open the ticket PDF. Try again.'
  } finally {
    printingTicketIds.value.delete(ticket.id)
  }
}

// Resend email for selected tickets
const resendSelectedEmails = async () => {
  const count = selectedTicketIds.value.length

  if (count === 0) {
    return
  }

  if (!confirm(`Resend ticket emails for ${count} selected ticket(s)? Tickets without buyer name or email will be skipped.`)) {
    return
  }

  try {
    isResending.value = true
    const result = await post('/api/tickets/bulk-resend-email', {
      ticketIds: selectedTicketIds.value
    })

    if (result.success) {
      const skippedMessage = result.totalSkipped ? ` ${result.totalSkipped} skipped.` : ''
      const failedMessage = result.totalFailed ? ` ${result.totalFailed} failed.` : ''
      alert(`${result.totalSent} email(s) sent.${skippedMessage}${failedMessage}`)
    }

    error.value = result.totalFailed ? 'Some ticket emails could not be resent' : null
  } catch (err) {
    console.error('Failed to resend selected emails:', err)
    error.value = err.message || 'Failed to resend selected emails'
    alert(`Failed to resend selected emails: ${err.message}`)
  } finally {
    isResending.value = false
  }
}

// Delete ticket
const deleteTicket = async (ticketId) => {
  if (!confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
    return
  }
  
  try {
    await deleteApi(`/api/tickets/${ticketId}`)
    await loadTickets()
    await loadGroups()
    await loadStats()
    error.value = null
  } catch (err) {
    console.error('Failed to delete ticket:', err)
    error.value = err.message || 'Failed to delete ticket'
  }
}

// Reset forms
const resetTicketForm = () => {
  Object.assign(ticketForm, {
    description: '',
    location: '',
    table: null,
    price: 0,
    buyer: '',
    buyerDocument: '',
    buyerEmail: '',
    buyerPhone: '',
    order: '',
    salesEndDateTime: '',
    checkedIn: false,
    checkedInAt: '',
    accessoryCollected: false,
    accessoryCollectedAt: '',
    accessoryCollectedNotes: ''
  })
}

const resetBatchForm = () => {
  Object.assign(batchForm, {
    description: '',
    location: '',
    table: null,
    price: 0,
    quantity: 1,
    buyer: '',
    buyerDocument: '',
    buyerEmail: '',
    buyerPhone: '',
    order: '',
    salesEndDateTime: ''
  })
}

// Handle check-in status change
const onCheckedInChange = () => {
  if (ticketForm.checkedIn && !ticketForm.checkedInAt) {
    // If checking in and no date set, set current date/time
    ticketForm.checkedInAt = formatDateTimeLocalInput(new Date())
  } else if (!ticketForm.checkedIn) {
    // If unchecking, clear the check-in date
    ticketForm.checkedInAt = ''
  }
}

// Handle accessory pickup status change
const onAccessoryCollectedChange = () => {
  if (ticketForm.accessoryCollected && !ticketForm.accessoryCollectedAt) {
    // If marking as collected and no date set, set current date/time
    ticketForm.accessoryCollectedAt = formatDateTimeLocalInput(new Date())
  } else if (!ticketForm.accessoryCollected) {
    // If unmarking, clear the pickup date
    ticketForm.accessoryCollectedAt = ''
  }
}

// Format date
const formatDate = (dateString) => {
  if (!dateString) return 'No date'
  return new Date(dateString).toLocaleString()
}

// Store for cached confirmation URLs to avoid repeated API calls
const confirmationUrlCache = ref({})
const pendingUrls = new Set() // Track URLs being generated to prevent duplicate requests

const openConfirmationPage = async (orderId) => {
  if (!orderId || pendingUrls.has(orderId)) return

  if (confirmationUrlCache.value[orderId]) {
    window.open(confirmationUrlCache.value[orderId], '_blank', 'noopener')
    return
  }

  const targetWindow = window.open('', '_blank')
  if (targetWindow) {
    targetWindow.opener = null
    targetWindow.document.write('<!doctype html><title>Opening confirmation...</title><p>Opening confirmation...</p>')
    targetWindow.document.close()
  }
  pendingUrls.add(orderId)

  try {
    const response = await get(`/api/orders/${orderId}/confirmation-hash?eventId=${eventId.value}`)
    if (!response?.hash) {
      throw new Error('Confirmation hash was not returned')
    }

    const confirmationUrl = `${window.location.origin}/confirmation/${response.hash}`
    confirmationUrlCache.value[orderId] = confirmationUrl

    if (targetWindow) {
      targetWindow.location.href = confirmationUrl
    } else {
      window.open(confirmationUrl, '_blank', 'noopener')
    }
  } catch (err) {
    if (targetWindow) {
      targetWindow.close()
    }
    error.value = err?.message || 'Failed to open confirmation page'
  } finally {
    pendingUrls.delete(orderId)
  }
}

// Toggle ticket selection
const toggleTicketSelection = (ticketId) => {
  const index = selectedTicketIds.value.indexOf(ticketId)
  if (index > -1) {
    selectedTicketIds.value.splice(index, 1)
  } else {
    selectedTicketIds.value.push(ticketId)
  }
}

// Clear selection
const clearSelection = () => {
  selectedTicketIds.value = []
}

// Show bulk edit modal
const showBulkEditModal = () => {
  resetBulkEditForm()
  isBulkEditModalOpen.value = true
}

// Save bulk edit
const saveBulkEdit = async () => {
  try {
    // Build updates object with only filled fields or cleared fields
    const updates = {}
    
    // Handle location
    if (bulkEditForm.clearLocation) {
      updates.location = null
    } else if (bulkEditForm.location) {
      updates.location = bulkEditForm.location
    }
    
    // Handle table
    if (bulkEditForm.clearTable) {
      updates.table = null
    } else if (bulkEditForm.table) {
      updates.table = parseInt(bulkEditForm.table)
    }
    
    // Handle order
    if (bulkEditForm.clearOrder) {
      updates.order = null
    } else if (bulkEditForm.order) {
      updates.order = bulkEditForm.order
    }
    
    // Handle buyer
    if (bulkEditForm.clearBuyer) {
      updates.buyer = null
    } else if (bulkEditForm.buyer) {
      updates.buyer = bulkEditForm.buyer
    }
    
    // Handle buyerDocument
    if (bulkEditForm.clearBuyerDocument) {
      updates.buyerDocument = null
    } else if (bulkEditForm.buyerDocument) {
      updates.buyerDocument = bulkEditForm.buyerDocument
    }
    
    // Handle buyerEmail
    if (bulkEditForm.clearBuyerEmail) {
      updates.buyerEmail = null
    } else if (bulkEditForm.buyerEmail) {
      updates.buyerEmail = bulkEditForm.buyerEmail
    }

    if (bulkEditForm.clearBuyerPhone) {
      updates.buyerPhone = null
    } else if (bulkEditForm.buyerPhone) {
      updates.buyerPhone = bulkEditForm.buyerPhone
    }
    
    // Handle checkedIn
    if (bulkEditForm.checkedIn !== undefined) {
      updates.checkedIn = bulkEditForm.checkedIn
    }
    
    // Handle checkedInAt
    if (bulkEditForm.checkedInAt) {
      updates.checkedInAt = serializeDateTimeLocalInput(bulkEditForm.checkedInAt)
    }
    
    // Handle accessoryCollected
    if (bulkEditForm.accessoryCollected !== undefined) {
      updates.accessoryCollected = bulkEditForm.accessoryCollected
    }
    
    // Handle accessoryCollectedAt
    if (bulkEditForm.accessoryCollectedAt) {
      updates.accessoryCollectedAt = serializeDateTimeLocalInput(bulkEditForm.accessoryCollectedAt)
    }

    // Handle accessoryCollectedNotes
    if (bulkEditForm.accessoryCollectedNotes) {
      updates.accessoryCollectedNotes = bulkEditForm.accessoryCollectedNotes
    }
    
    if (Object.keys(updates).length === 0) {
      error.value = 'Please fill at least one field to update or check a "Clear" option'
      return
    }
    
    const result = await post('/api/tickets/bulk-edit', {
      ticketIds: selectedTicketIds.value,
      updates
    })
    
    if (result.success) {
      // Close modal and reload
      isBulkEditModalOpen.value = false
      resetBulkEditForm()
      clearSelection()
      await loadTickets()
      await loadGroups()
      await loadStats()
      error.value = null
    }
  } catch (err) {
    console.error('Failed to bulk edit tickets:', err)
    error.value = err.message || 'Failed to bulk edit tickets'
  }
}

// Confirm bulk delete
const confirmBulkDelete = () => {
  const count = selectedTicketIds.value.length
  if (confirm(`Are you sure you want to delete ${count} ticket(s)? This action cannot be undone.`)) {
    performBulkDelete()
  }
}

// Perform bulk delete
const performBulkDelete = async () => {
  try {
    const result = await post('/api/tickets/bulk-delete', {
      ticketIds: selectedTicketIds.value
    })
    
    if (result.success) {
      clearSelection()
      await loadTickets()
      await loadGroups()
      await loadStats()
      error.value = null
    }
  } catch (err) {
    console.error('Failed to bulk delete tickets:', err)
    error.value = err.message || 'Failed to bulk delete tickets'
  }
}

// Reset bulk edit form
const resetBulkEditForm = () => {
  Object.assign(bulkEditForm, {
    location: '',
    table: '',
    order: '',
    buyer: '',
    buyerDocument: '',
    buyerEmail: '',
    buyerPhone: '',
    checkedIn: false,
    checkedInAt: '',
    accessoryCollected: false,
    accessoryCollectedAt: '',
    accessoryCollectedNotes: '',
    clearLocation: false,
    clearTable: false,
    clearOrder: false,
    clearBuyer: false,
    clearBuyerDocument: false,
    clearBuyerEmail: false,
    clearBuyerPhone: false
  })
}

// Load data on mount
onMounted(async () => {
  if (isAuthenticated.value) {
    await Promise.all([
      loadEvent(),
      loadTickets(),
      loadGroups(),
      loadStats()
    ])
  }
})
</script>

<style scoped>
.ticket-row > td {
  padding: 0.75rem;
}

@media (max-width: 1023px) {
  .ticket-table,
  .ticket-table tbody,
  .ticket-table tbody > tr {
    display: block;
  }

  .ticket-table tbody > .ticket-row {
    display: grid;
    grid-template-columns: 1.25rem minmax(0, 1fr) minmax(5.5rem, auto);
    grid-template-areas:
      "select buyer checkin"
      ". number kit"
      ". location more"
      ". order more";
    gap: 0.25rem 0.625rem;
    padding: 0.75rem;
  }

  .ticket-row > td { padding: 0; }
  .ticket-select { grid-area: select; }
  .ticket-buyer { grid-area: buyer; }
  .ticket-number { grid-area: number; }
  .ticket-location { grid-area: location; }
  .ticket-checkin { grid-area: checkin; max-width: 8rem; }
  .ticket-kit { grid-area: kit; max-width: 8rem; }
  .ticket-order { grid-area: order; }
  .ticket-more { grid-area: more; max-width: 8rem; }
}

.event-detail-description {
  display: -webkit-box;
  line-clamp: 3;
  max-height: 5.25rem;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
</style>

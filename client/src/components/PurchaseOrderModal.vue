<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="isOpen && backlogItem" class="modal-overlay" @click="close">
        <div class="modal-container" @click.stop>
          <div class="modal-header">
            <h3 class="modal-title">
              {{ mode === 'create' ? 'Create Purchase Order' : 'Purchase Order Details' }}
            </h3>
            <button class="close-button" @click="close">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <!-- Backlog item context -->
            <div class="context-card">
              <div class="context-header">
                <h4 class="item-name">{{ translateProductName(backlogItem.item_name) }}</h4>
                <span class="priority-badge" :class="backlogItem.priority">
                  {{ translatePriority(backlogItem.priority) }}
                </span>
              </div>
              <div class="context-grid">
                <div class="info-item">
                  <div class="info-label">Order ID</div>
                  <div class="info-value order-id">{{ backlogItem.order_id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Item SKU</div>
                  <div class="info-value sku">{{ backlogItem.item_sku }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Quantity Needed</div>
                  <div class="info-value">{{ backlogItem.quantity_needed }} units</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Quantity Available</div>
                  <div class="info-value">{{ backlogItem.quantity_available }} units</div>
                </div>
              </div>
            </div>

            <!-- CREATE MODE -->
            <form v-if="mode === 'create'" class="po-form" @submit.prevent="submitForm">
              <div v-if="submitError" class="error-banner">{{ submitError }}</div>

              <div class="form-row">
                <div class="form-group flex-1">
                  <label for="supplier-name">Supplier Name</label>
                  <input
                    id="supplier-name"
                    v-model="form.supplier_name"
                    type="text"
                    placeholder="e.g. Acme Manufacturing"
                    class="po-input"
                    required
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="po-quantity">Quantity</label>
                  <input
                    id="po-quantity"
                    v-model.number="form.quantity"
                    type="number"
                    min="1"
                    class="po-input"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="unit-cost">Unit Cost</label>
                  <input
                    id="unit-cost"
                    v-model.number="form.unit_cost"
                    type="number"
                    min="0"
                    step="0.01"
                    class="po-input"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="delivery-date">Expected Delivery Date</label>
                  <input
                    id="delivery-date"
                    v-model="form.expected_delivery_date"
                    type="date"
                    class="po-input"
                    required
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group flex-1">
                  <label for="po-notes">Notes (optional)</label>
                  <textarea
                    id="po-notes"
                    v-model="form.notes"
                    class="po-textarea"
                    rows="3"
                    placeholder="Additional details for this purchase order"
                  ></textarea>
                </div>
              </div>

              <div class="estimated-total" v-if="form.quantity && form.unit_cost">
                <span class="info-label">Estimated Total</span>
                <span class="total-value">{{ formatCurrency(estimatedTotal, currentCurrency) }}</span>
              </div>
            </form>

            <!-- VIEW MODE -->
            <div v-else class="po-view">
              <div v-if="viewLoading" class="loading-state">Loading purchase order...</div>
              <div v-else-if="viewError" class="error-banner">{{ viewError }}</div>
              <div v-else-if="purchaseOrder" class="info-grid">
                <div class="info-item">
                  <div class="info-label">PO ID</div>
                  <div class="info-value order-id">{{ purchaseOrder.id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Status</div>
                  <div class="info-value">
                    <span class="badge" :class="statusClass(purchaseOrder.status)">{{ purchaseOrder.status }}</span>
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">Supplier</div>
                  <div class="info-value">{{ purchaseOrder.supplier_name }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Quantity</div>
                  <div class="info-value">{{ purchaseOrder.quantity }} units</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Unit Cost</div>
                  <div class="info-value">{{ formatCurrencyWithDecimals(purchaseOrder.unit_cost, currentCurrency, 2) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Total</div>
                  <div class="info-value">{{ formatCurrency(purchaseOrder.quantity * purchaseOrder.unit_cost, currentCurrency) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Expected Delivery</div>
                  <div class="info-value">{{ formatDate(purchaseOrder.expected_delivery_date) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Created</div>
                  <div class="info-value">{{ formatDate(purchaseOrder.created_date) }}</div>
                </div>
                <div class="info-item flex-1" v-if="purchaseOrder.notes">
                  <div class="info-label">Notes</div>
                  <div class="info-value">{{ purchaseOrder.notes }}</div>
                </div>
              </div>
              <div v-else class="empty-state">No purchase order found for this item.</div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-secondary" @click="close">{{ t('profileDetails.close') }}</button>
            <button
              v-if="mode === 'create'"
              class="btn-primary"
              :disabled="!isFormValid || submitting"
              @click="submitForm"
            >
              {{ submitting ? 'Creating...' : 'Create Purchase Order' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from '../composables/useI18n'
import { formatCurrency, formatCurrencyWithDecimals } from '../utils/currency'
import { api } from '../api'

const { t, translateProductName, currentCurrency } = useI18n()

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  backlogItem: {
    type: Object,
    default: null
  },
  mode: {
    type: String,
    default: 'create'
  }
})

const emit = defineEmits(['close', 'po-created'])

const defaultForm = () => ({
  supplier_name: '',
  quantity: null,
  unit_cost: null,
  expected_delivery_date: '',
  notes: ''
})

const form = ref(defaultForm())
const submitting = ref(false)
const submitError = ref(null)

const purchaseOrder = ref(null)
const viewLoading = ref(false)
const viewError = ref(null)

const isFormValid = computed(() => {
  return (
    form.value.supplier_name.trim() !== '' &&
    form.value.quantity > 0 &&
    form.value.unit_cost > 0 &&
    form.value.expected_delivery_date !== ''
  )
})

const estimatedTotal = computed(() => {
  return (form.value.quantity || 0) * (form.value.unit_cost || 0)
})

const translatePriority = (priority) => {
  const map = {
    high: t('priority.high'),
    medium: t('priority.medium'),
    low: t('priority.low')
  }
  return map[priority] || priority
}

const statusClass = (status) => {
  if (!status) return ''
  const s = status.toLowerCase()
  if (s === 'delivered' || s === 'completed') return 'success'
  if (s === 'pending' || s === 'ordered') return 'info'
  if (s === 'delayed' || s === 'cancelled') return 'danger'
  return 'info'
}

const close = () => {
  emit('close')
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return 'N/A'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const loadPurchaseOrder = async () => {
  if (!props.backlogItem) return

  if (props.backlogItem.purchase_order) {
    purchaseOrder.value = props.backlogItem.purchase_order
    return
  }

  viewLoading.value = true
  viewError.value = null
  try {
    const response = await api.getPurchaseOrderByBacklogItem(props.backlogItem.id)
    purchaseOrder.value = Array.isArray(response) ? response[0] || null : response
  } catch (err) {
    viewError.value = 'Failed to load purchase order'
    console.error(err)
  } finally {
    viewLoading.value = false
  }
}

const resetState = () => {
  submitError.value = null
  viewError.value = null
  purchaseOrder.value = null

  const shortage = props.backlogItem
    ? props.backlogItem.quantity_needed - props.backlogItem.quantity_available
    : null

  form.value = {
    ...defaultForm(),
    quantity: shortage && shortage > 0 ? shortage : null
  }

  if (props.mode === 'view') {
    loadPurchaseOrder()
  }
}

const submitForm = async () => {
  if (!isFormValid.value || submitting.value || !props.backlogItem) return

  submitting.value = true
  submitError.value = null
  try {
    const po = await api.createPurchaseOrder({
      backlog_item_id: props.backlogItem.id,
      supplier_name: form.value.supplier_name.trim(),
      quantity: form.value.quantity,
      unit_cost: form.value.unit_cost,
      expected_delivery_date: form.value.expected_delivery_date,
      notes: form.value.notes
    })
    emit('po-created', po)
  } catch (err) {
    submitError.value = err?.response?.data?.detail || 'Failed to create purchase order'
    console.error(err)
  } finally {
    submitting.value = false
  }
}

watch(() => props.isOpen, (open) => {
  if (open) {
    resetState()
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal-container {
  background: var(--bg-surface);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border);
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.025em;
}

.close-button {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.15s ease;
}

.close-button:hover {
  background: var(--bg-muted);
  color: var(--text-primary);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
}

.context-card {
  background: var(--bg-subtle);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}

.context-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.item-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.priority-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  flex-shrink: 0;
}

.priority-badge.high {
  background: var(--danger-bg);
  color: var(--danger-text);
}

.priority-badge.medium {
  background: var(--warning-bg);
  color: var(--warning-text);
}

.priority-badge.low {
  background: var(--info-bg);
  color: var(--info-text);
}

.context-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.info-item.flex-1 {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
}

.info-value {
  font-size: 0.938rem;
  color: var(--text-primary);
  font-weight: 500;
}

.info-value.order-id,
.info-value.sku {
  font-family: 'Monaco', 'Courier New', monospace;
  color: var(--accent);
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.badge.success {
  background: var(--success-bg);
  color: var(--success-text);
}

.badge.info {
  background: var(--info-bg);
  color: var(--info-text);
}

.badge.danger {
  background: var(--danger-bg);
  color: var(--danger-text);
}

.po-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.form-group.flex-1 {
  flex: 1;
}

label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-tertiary);
}

.po-input,
.po-textarea {
  padding: 0.75rem;
  border: 2px solid var(--border);
  border-radius: 8px;
  font-size: 0.95rem;
  transition: border-color 0.2s ease;
  font-family: inherit;
  background: var(--bg-surface);
  color: var(--text-primary);
}

.po-input::placeholder,
.po-textarea::placeholder {
  color: var(--text-faint);
}

.po-textarea {
  resize: vertical;
}

.po-input:focus,
.po-textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.estimated-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  background: var(--sky-soft);
  border: 1px solid var(--sky-pale);
  border-radius: 8px;
}

.total-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
}

.error-banner {
  padding: 0.75rem 1rem;
  background: var(--danger-soft);
  border: 1px solid var(--danger-bg);
  color: var(--danger-text);
  border-radius: 8px;
  font-size: 0.875rem;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-secondary {
  padding: 0.625rem 1.25rem;
  background: var(--bg-muted);
  border: 1px solid var(--border);
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--text-body);
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.btn-secondary:hover {
  background: var(--border);
  border-color: var(--border-strong);
}

.btn-primary {
  padding: 0.625rem 1.25rem;
  background: var(--btn-solid-bg);
  border: 1px solid var(--btn-solid-bg);
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--btn-solid-text);
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.btn-primary:hover:not(:disabled) {
  background: var(--btn-solid-bg-hover);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Modal transition animations */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.2s ease;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.95);
}
</style>

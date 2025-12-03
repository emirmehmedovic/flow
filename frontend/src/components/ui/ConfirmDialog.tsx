'use client'

import { AlertTriangle, Trash2, Info, HelpCircle } from 'lucide-react'
import Modal, { ModalFooter } from './Modal'
import Button from './Button'

type DialogType = 'danger' | 'warning' | 'info' | 'confirm'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  type?: DialogType
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
}

const dialogConfig: Record<DialogType, { icon: typeof AlertTriangle; iconBg: string; iconColor: string; buttonVariant: 'danger' | 'primary' }> = {
  danger: { icon: Trash2, iconBg: 'bg-red-100', iconColor: 'text-red-600', buttonVariant: 'danger' },
  warning: { icon: AlertTriangle, iconBg: 'bg-amber-100', iconColor: 'text-amber-600', buttonVariant: 'primary' },
  info: { icon: Info, iconBg: 'bg-blue-100', iconColor: 'text-blue-600', buttonVariant: 'primary' },
  confirm: { icon: HelpCircle, iconBg: 'bg-slate-100', iconColor: 'text-slate-600', buttonVariant: 'primary' },
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  type = 'confirm',
  title,
  message,
  confirmLabel = 'Potvrdi',
  cancelLabel = 'Odustani',
  loading = false,
}: ConfirmDialogProps) {
  const config = dialogConfig[type]
  const Icon = config.icon

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" showClose={false}>
      <div className="text-center">
        <div className={`w-16 h-16 rounded-2xl ${config.iconBg} flex items-center justify-center mx-auto mb-4`}>
          <Icon className={`w-8 h-8 ${config.iconColor}`} />
        </div>
        <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-500">{message}</p>
      </div>

      <ModalFooter className="justify-center">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={config.buttonVariant} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

// Pre-built dialogs
export function DeleteConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  itemName,
  loading,
}: {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  itemName?: string
  loading?: boolean
}) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      type="danger"
      title="Obriši"
      message={itemName ? `Da li ste sigurni da želite obrisati "${itemName}"? Ova akcija se ne može poništiti.` : 'Da li ste sigurni da želite obrisati ovaj zapis? Ova akcija se ne može poništiti.'}
      confirmLabel="Obriši"
      loading={loading}
    />
  )
}

export function UnsavedChangesDialog({
  isOpen,
  onClose,
  onConfirm,
}: {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      type="warning"
      title="Nesačuvane promjene"
      message="Imate nesačuvane promjene. Da li ste sigurni da želite napustiti stranicu?"
      confirmLabel="Napusti"
      cancelLabel="Ostani"
    />
  )
}

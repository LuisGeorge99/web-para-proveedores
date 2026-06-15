import { useEffect, useMemo, useState } from 'react'
import { Toaster, toast } from 'react-hot-toast'

interface Supplier {
  id: string
  name: string
  contact: string
  address: string
  phone: string
  email: string
}

const STORAGE_KEY = 'proveedores_local'

const initialFormState: Omit<Supplier, 'id'> = {
  name: '',
  contact: '',
  address: '',
  phone: '',
  email: '',
}

function App() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [form, setForm] = useState<Omit<Supplier, 'id'>>(initialFormState)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setSuppliers(JSON.parse(stored))
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(suppliers))
  }, [suppliers])

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  const isValidPhone = (value: string) => /^\+?[0-9\s\-()]{7,20}$/.test(value)

  const formErrors = useMemo(() => {
    const errors: Record<string, string> = {}
    if (!form.name.trim()) errors.name = 'Nombre es obligatorio'
    if (!form.contact.trim()) errors.contact = 'Contacto es obligatorio'
    if (!form.address.trim()) errors.address = 'Direccion es obligatoria'
    if (!form.phone.trim()) {
      errors.phone = 'Telefono es obligatorio'
    } else if (!isValidPhone(form.phone.trim())) {
      errors.phone = 'Telefono debe ser valido'
    }
    if (!form.email.trim()) {
      errors.email = 'Email es obligatorio'
    } else if (!isValidEmail(form.email.trim())) {
      errors.email = 'Email debe ser valido'
    }
    return errors
  }, [form])

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const resetForm = () => {
    setForm(initialFormState)
    setEditingId(null)
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (Object.keys(formErrors).length > 0) {
      Object.values(formErrors).forEach((message) => toast.error(message))
      return
    }

    if (editingId) {
      setSuppliers((current) =>
        current.map((supplier) =>
          supplier.id === editingId ? { ...supplier, ...form } : supplier,
        ),
      )
      toast.success('Proveedor actualizado correctamente')
    } else {
      const newSupplier: Supplier = {
        id: crypto.randomUUID(),
        ...form,
      }
      setSuppliers((current) => [newSupplier, ...current])
      toast.success('Proveedor creado correctamente')
    }

    resetForm()
  }

  const handleEdit = (supplier: Supplier) => {
    setEditingId(supplier.id)
    setForm({
      name: supplier.name,
      contact: supplier.contact,
      address: supplier.address,
      phone: supplier.phone,
      email: supplier.email,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = (supplierId: string) => {
    setSuppliers((current) => current.filter((item) => item.id !== supplierId))
    toast.success('Proveedor eliminado')
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <Toaster position="top-right" />

      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-sm backdrop-blur-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-indigo-600">Gestion de Proveedores</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                Administra tus proveedores localmente
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Crea, edita y elimina proveedores.
              </p>
            </div>
            <div className="rounded-3xl bg-slate-100 px-4 py-3 text-sm text-slate-700 shadow-inner">
              {suppliers.length} proveedor{suppliers.length === 1 ? '' : 'es'} guardado{suppliers.length === 1 ? '' : 's'}
            </div>
          </div>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Formulario de proveedor</h2>
          <p className="mt-2 text-sm text-slate-600">
            Ingresa los datos del proveedor y guarda la información en el navegador.
          </p>

          <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-700">
                <span>Nombre</span>
                <input
                  value={form.name}
                  onChange={(event) => handleChange('name', event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Nombre del proveedor"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Contacto</span>
                <input
                  value={form.contact}
                  onChange={(event) => handleChange('contact', event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Persona de contacto"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-700 sm:col-span-2">
                <span>Dirección</span>
                <input
                  value={form.address}
                  onChange={(event) => handleChange('address', event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Dirección completa"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Teléfono</span>
                <input
                  value={form.phone}
                  onChange={(event) => handleChange('phone', event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="+504 1234-5678"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Correo electronico</span>
                <input
                  value={form.email}
                  onChange={(event) => handleChange('email', event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="proveedor@ejemplo.com"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Limpiar
              </button>
              <button
                type="submit"
                className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                {editingId ? 'Actualizar proveedor' : 'Crear proveedor'}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Lista de proveedores</h2>
              <p className="mt-2 text-sm text-slate-600">
                Revisa los proveedores guardados en Local Storage y administra su información.
              </p>
            </div>
          </div>

          {suppliers.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
              No hay proveedores registrados todavía.
            </div>
          ) : (
            <div className="mt-8 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-600">Nombre</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-600">Contacto</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-600">Direccion</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-600">Telefono</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-600">Correo electronico</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-600">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id}>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-800">{supplier.name}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-800">{supplier.contact}</td>
                      <td className="px-4 py-4 text-sm text-slate-800">{supplier.address}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-800">{supplier.phone}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-800">{supplier.email}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-800">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(supplier)}
                            className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(supplier.id)}
                            className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default App

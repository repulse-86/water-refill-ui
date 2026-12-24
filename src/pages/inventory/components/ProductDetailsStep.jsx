import { FileText, Image as ImageIcon, Tag, X } from 'lucide-react';
import FormField from '../../../components/ui/FormField';
import SelectField from '../../../components/ui/SelectField';
import { productRules, typeLabels } from '../../../store/productsStore';

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function ProductDetailsStep({
  register,
  control,
  errors,
  selectedType,
  currency = 'PHP',
  imagePreview,
  onImageChange,
  onClearImage,
}) {
  const isWaterRefill = selectedType === 'water_refill';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard icon={FileText} title="Basic information" description="What is this product?">
          <div className="space-y-4">
            <FormField label="Product name" htmlFor="product-name" error={errors.name?.message}>
              <input type="text" placeholder="e.g. Purified Water" {...register('name', productRules.name)} />
            </FormField>

            <div className={isWaterRefill ? 'grid gap-4 sm:grid-cols-2' : undefined}>
              <FormField label="Type" htmlFor="product-type" error={errors.type?.message}>
                <SelectField
                  name="type"
                  control={control}
                  rules={productRules.type}
                  options={Object.entries(typeLabels).map(([value, label]) => ({ value, label }))}
                />
              </FormField>

              {isWaterRefill && (
                <FormField label="Volume (Gallons)" htmlFor="product-volume" error={errors.volume_gallons?.message}>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 5"
                    {...register('volume_gallons', productRules.volume_gallons)}
                  />
                </FormField>
              )}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Tag}
          title="Inventory & pricing"
          description={isWaterRefill ? 'Set the price for this refill.' : 'Set a price and track your stock.'}
        >
          <div className="space-y-4">
            <FormField label={`Price (${currency})`} htmlFor="product-price" error={errors.price?.message}>
              <input type="number" step="0.01" placeholder="e.g. 25.00" {...register('price', productRules.price)} />
            </FormField>

            {isWaterRefill ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-500">
                Water refills do not need a stock count — their availability is managed through the
                components you add in the next step.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Stock Quantity" htmlFor="product-stock" error={errors.stock_quantity?.message}>
                  <input type="number" {...register('stock_quantity', productRules.stock_quantity)} />
                </FormField>
                <FormField label="Reorder Point" htmlFor="product-reorder" error={errors.reorder_point?.message}>
                  <input type="number" {...register('reorder_point', productRules.reorder_point)} />
                </FormField>
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        icon={ImageIcon}
        title="Product image"
        description="Optional photo shown at the register, on orders, and in reports."
      >
        <div className="flex items-center gap-4">
          {imagePreview && (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
              />
              <button
                type="button"
                onClick={onClearImage}
                aria-label="Remove image"
                className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          )}
          <div>
            <input type="file" id="product-image" accept="image/*" onChange={onImageChange} className="hidden" />
            <label
              htmlFor="product-image"
              className="inline-flex cursor-pointer items-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {imagePreview ? 'Change image' : 'Upload image'}
            </label>
            <p className="mt-1 text-xs text-slate-400">PNG, JPG up to 500KB</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

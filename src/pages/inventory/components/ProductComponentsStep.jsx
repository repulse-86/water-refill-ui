import { useForm } from 'react-hook-form';
import { Info, ListPlus, PackagePlus, Plus, Trash2, PackageCheck } from 'lucide-react';
import FormField from '../../../components/ui/FormField';
import SelectField from '../../../components/ui/SelectField';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { cn } from '../../../utils/cn';

export default function ProductComponentsStep({ product, allProducts = [], components = [], onChange, error }) {
  const {
    handleSubmit,
    reset,
    control,
    register,
    formState: { errors },
  } = useForm({ defaultValues: { component_id: '', quantity: 1 } });

  const isPlaceholderProduct = !product?.name;
  const productLabel = isPlaceholderProduct ? 'this product' : `“${product.name}”`;

  const remainingProducts = allProducts.filter(
    (candidate) => candidate.id !== product?.id && !components.some((component) => component.component_id === candidate.id)
  );

  const onAdd = (data) => {
    const component = allProducts.find((candidate) => candidate.id === Number(data.component_id));
    if (!component) return;

    onChange([
      ...components,
      {
        component_id: Number(data.component_id),
        component_name: component.name,
        quantity: Math.max(1, Number(data.quantity) || 1),
      },
    ]);
    reset({ component_id: '', quantity: 1 });
  };

  const onRemove = (componentId) => {
    onChange(components.filter((component) => component.component_id !== componentId));
  };

  const onUpdateQuantity = (componentId, quantity) => {
    onChange(
      components.map((component) =>
        component.component_id === componentId
          ? { ...component, quantity: Math.max(1, Number(quantity) || 1) }
          : component
      )
    );
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900 sm:col-span-2">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
          <div className="space-y-1">
            <p className="font-semibold">What is a component?</p>
            <p>
              A component is a product you need to make or refill {productLabel}. For example, a refill
              needs a bottle and a cap. When this product is sold, component stock is updated
              automatically.
            </p>
            <p className="text-sky-700">
              If {productLabel} needs no components, just tap <strong>Continue</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <h4 className="text-sm font-semibold text-slate-800">Component list</h4>
          <Badge variant={components.length > 0 ? 'blue' : 'slate'}>
            {components.length} {components.length === 1 ? 'item' : 'items'}
          </Badge>
        </div>

        {components.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200">
              <PackagePlus className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-700">No components yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Start by picking the product you use up in the form, then set how many of it go into{' '}
              {productLabel}.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {components.map((component) => (
              <li
                key={component.component_id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
              >
                <p className="text-sm font-medium text-slate-900">{component.component_name}</p>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`component-qty-${component.component_id}`}
                    className="text-xs text-slate-500"
                  >
                    Qty needed:
                  </label>
                  <input
                    id={`component-qty-${component.component_id}`}
                    type="number"
                    min={1}
                    value={component.quantity}
                    onChange={(event) => onUpdateQuantity(component.component_id, event.target.value)}
                    className="w-20 rounded border border-slate-300 px-2 py-1 text-xs focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    aria-label={`Remove ${component.component_name}`}
                    title="Remove component"
                    className="px-2 text-red-600 hover:bg-red-50 hover:border-red-300"
                    onClick={() => onRemove(component.component_id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {remainingProducts.length > 0 ? (
        <div className="self-start rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <ListPlus className="w-4 h-4 text-sky-600" />
            {components.length === 0 ? 'Add a component' : 'Add another component'}
          </p>
          <form onSubmit={handleSubmit(onAdd)} className="space-y-3" noValidate>
            <FormField label="1 · Choose a component" error={errors.component_id?.message}>
              <SelectField
                name="component_id"
                control={control}
                rules={{ required: 'Please choose a component from the list.' }}
                options={remainingProducts.map((candidate) => ({ value: String(candidate.id), label: candidate.name }))}
                placeholder="Select a product…"
              />
            </FormField>

            <FormField
              label={`2 · How many are needed for one ${productLabel}?`}
              htmlFor="component-quantity"
              error={errors.quantity?.message}
            >
              <input
                id="component-quantity"
                type="number"
                min={1}
                {...register('quantity', {
                  required: 'How many are needed?',
                  min: { value: 1, message: 'Enter at least 1' },
                })}
              />
            </FormField>

            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Pick a product and quantity, then tap Add to list.
              </p>
              <Button type="submit" variant="primary">
                <Plus className="w-4 h-4 mr-1" />
                Add to list
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div
          className={cn(
            'rounded-xl border p-4 text-xs shadow-sm sm:p-5',
            components.length > 0
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-500'
          )}
        >
          <div className="flex items-start gap-2">
            {components.length > 0 ? (
              <PackageCheck className="mt-0.5 w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <Info className="mt-0.5 w-4 h-4 shrink-0" />
            )}
            <div className="space-y-1">
              {components.length > 0 ? (
                <>
                  <p className="font-semibold">All products are in the list.</p>
                  <p>
                    You have added every available product. Tap <strong>Continue</strong> when you are
                    ready to review and save.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold">No products to choose from yet.</p>
                  <p>Create some products first, then come back to add them as components.</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="flex items-start gap-1 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 shadow-sm sm:col-span-2">
          <span>{Array.isArray(error) ? error[0] : error}</span>
        </p>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useShallow } from 'zustand/shallow';
import { ArrowLeft, Boxes, CircleCheckBig, FileText, Loader2, Package } from 'lucide-react';
import useProductsStore, { typeLabels } from '../../store/productsStore';
import useSettingsStore from '../../store/settingsStore';
import useServerFieldErrors from '../../hooks/useServerFieldErrors';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import WizardStepper from './components/WizardStepper';
import ProductDetailsStep from './components/ProductDetailsStep';
import ProductComponentsStep from './components/ProductComponentsStep';
import { toastError } from '../../utils/toast';
import * as bomApi from '../../api/bom';

const emptyForm = {
  name: '',
  type: 'water_refill',
  volume_gallons: '',
  price: '',
  stock_quantity: 0,
  reorder_point: 0,
};

const wizardSteps = [
  {
    id: 1,
    label: 'Product details',
    shortLabel: 'Details',
    icon: FileText,
    hint: 'Name, type, price & stock',
    title: 'Product details',
    description: 'Fill in the basics about this product. You will add its components in the next step.',
  },
  {
    id: 2,
    label: 'Components',
    shortLabel: 'Components',
    icon: Boxes,
    hint: 'What this product is made from',
    title: 'Add components',
    description: 'Pick the products this one is made from, and how many of each you need.',
  },
  {
    id: 3,
    label: 'Review & save',
    shortLabel: 'Review',
    icon: CircleCheckBig,
    hint: 'Check everything & save',
    title: 'Review & save',
    description: 'Check everything below, then save. Nothing is saved until you tap the button.',
  },
];

export default function ProductEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const currency = useSettingsStore((state) => state.settings?.currency ?? 'PHP');

  const { products, createProduct, updateProduct, status, fieldErrors, resetErrors, fetchProducts } =
    useProductsStore(
      useShallow((state) => ({
        products: state.products,
        createProduct: state.createProduct,
        updateProduct: state.updateProduct,
        status: state.status,
        fieldErrors: state.fieldErrors,
        resetErrors: state.resetErrors,
        fetchProducts: state.fetchProducts,
      }))
    );

  const [step, setStep] = useState(1);
  const [imagePreview, setImagePreview] = useState('');
  const [components, setComponents] = useState([]);
  const [editedProduct, setEditedProduct] = useState(null);
  const [loadState, setLoadState] = useState(isEditing ? 'loading' : 'ready');
  const [dirty, setDirty] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const fetchAttemptedRef = useRef(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    control,
    watch,
    trigger,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm({ defaultValues: emptyForm });

  const selectedType = watch('type') ?? 'water_refill';
  const formValues = watch();
  const currentStep = wizardSteps.find((item) => item.id === step) ?? wizardSteps[0];
  const isFormDirty = dirty || isDirty;

  useServerFieldErrors({ setError, fieldErrors });

  useEffect(() => {
    resetErrors();

    if (!isEditing) {
      reset(emptyForm);
      setComponents([]);
      setImagePreview('');
      setEditedProduct(null);
      setLoadState('ready');
      return undefined;
    }

    const found = products.find((item) => String(item.id) === String(id));

    if (found) {
      let cancelled = false;
      setEditedProduct(found);
      bomApi
        .listProductComponents(found.id)
        .catch(() => [])
        .then((loadedComponents) => {
          if (cancelled) return;
          reset({
            name: found.name ?? '',
            type: found.type ?? 'water_refill',
            volume_gallons: found.volume_gallons ?? '',
            price: found.price ?? '',
            stock_quantity: found.stock_quantity ?? 0,
            reorder_point: found.reorder_point ?? 0,
          });
          setComponents(
            (loadedComponents || []).map((component) => ({
              component_id: component.component_id,
              component_name: component.component_name,
              quantity: component.quantity,
            }))
          );
          setImagePreview(found.image ?? '');
          setLoadState('ready');
        });

      return () => {
        cancelled = true;
      };
    }

    if (products.length === 0) {
      if (!fetchAttemptedRef.current) {
        fetchAttemptedRef.current = true;
        fetchProducts().then((result) => {
          const match = result?.success
            ? (result.products ?? []).find((item) => String(item.id) === String(id))
            : null;
          if (!match) setLoadState('notfound');
        });
      }
      return undefined;
    }

    setLoadState('notfound');
    return undefined;
  }, [id, isEditing, products, fetchProducts, reset, resetErrors]);

  useEffect(() => {
    if (!fieldErrors || Object.keys(fieldErrors).length === 0) return;
    setStep('components' in fieldErrors ? 2 : 1);
  }, [fieldErrors]);

  useEffect(() => {
    if (selectedType !== 'water_refill') return;
    clearErrors(['stock_quantity', 'reorder_point']);
    const stock = Number(getValues('stock_quantity'));
    const reorder = Number(getValues('reorder_point'));
    if (!Number.isFinite(stock) || stock < 0) setValue('stock_quantity', 0);
    if (!Number.isFinite(reorder) || reorder < 0) setValue('reorder_point', 0);
  }, [selectedType, clearErrors, getValues, setValue]);

  useEffect(() => {
    if (!isFormDirty) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isFormDirty]);

  if (loadState === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/inventory"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Inventory
        </Link>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-sky-600" />
          <p className="mt-3 text-sm text-slate-500">Loading product…</p>
        </div>
      </div>
    );
  }

  if (loadState === 'notfound') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/inventory"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Inventory
        </Link>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Package className="h-6 w-6 text-slate-400" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Product not found</h1>
          <p className="mt-1 text-sm text-slate-500">
            This product may have been deleted, or the link is incorrect.
          </p>
          <div className="mt-6">
            <Button type="button" onClick={() => navigate('/inventory')}>
              Back to Inventory
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isLoading = status === 'loading';

  const stepOneFields = () => {
    const fields = ['name', 'type', 'price'];
    if (selectedType === 'water_refill') {
      fields.push('volume_gallons');
    } else {
      fields.push('stock_quantity', 'reorder_point');
    }
    return fields;
  };

  const goToNextStep = async () => {
    if (step === 1) {
      const valid = await trigger(stepOneFields());
      if (valid) setStep(2);
      return;
    }
    if (step === 2) setStep(3);
  };

  const goToStep = (target) => {
    if (isLoading || target >= step) return;
    setStep(target);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      toastError('Image must be smaller than 500KB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setDirty(true);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview('');
    setDirty(true);
  };

  const handleComponentsChange = (next) => {
    setComponents(next);
    setDirty(true);
  };

  const requestLeave = (event) => {
    event?.preventDefault?.();
    if (!isFormDirty) {
      navigate('/inventory');
      return;
    }
    setLeaveConfirmOpen(true);
  };

  const confirmLeave = () => {
    setLeaveConfirmOpen(false);
    navigate('/inventory');
  };

  const handleValidationError = () => setStep(1);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      image: imagePreview || null,
      stock_quantity: selectedType === 'water_refill' ? 0 : data.stock_quantity,
      reorder_point: selectedType === 'water_refill' ? 0 : data.reorder_point,
      components: components.map((component) => ({
        component_id: component.component_id,
        quantity: component.quantity,
      })),
    };

    const result = isEditing
      ? await updateProduct(id, payload)
      : await createProduct(payload);

    if (result.success) navigate('/inventory');
  };

  const FormWrapper = step === 2 ? 'div' : 'form';
  const formWrapperProps =
    step === 2
      ? {}
      : { onSubmit: handleSubmit(onSubmit, handleValidationError), noValidate: true };

  const reviewRows = [
    ['Name', formValues.name],
    ['Type', typeLabels[formValues.type] ?? formValues.type],
    ...(selectedType === 'water_refill' ? [['Volume (Gallons)', formValues.volume_gallons]] : []),
    ['Price', `${currency} ${formValues.price}`],
    ...(selectedType === 'water_refill'
      ? [['Availability', 'Made to order (managed via components)']]
      : [
          ['Stock Quantity', formValues.stock_quantity],
          ['Reorder Point', formValues.reorder_point],
        ]),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <button
          type="button"
          onClick={requestLeave}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Inventory
        </button>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {isEditing ? 'Edit Product' : 'Add Product'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {isEditing
                ? `Update ${editedProduct?.name ?? 'this product'} — nothing is saved until the last step.`
                : 'Create a new product in 3 quick steps. Nothing is saved until the last step.'}
            </p>
          </div>
          {components.length > 0 && (
            <Badge variant="blue">
              {components.length} {components.length === 1 ? 'component' : 'components'}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <WizardStepper steps={wizardSteps} current={step} onStepClick={goToStep} />

        <div className="min-w-0 flex-1">
          <FormWrapper {...formWrapperProps}>
            <div className="mb-5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-600">
                Step {step} of {wizardSteps.length} · {currentStep.label}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <currentStep.icon className="h-4 w-4 text-sky-600" />
                <h2 className="text-sm font-semibold text-slate-800">{currentStep.title}</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">{currentStep.description}</p>
            </div>

            {step === 1 && (
              <ProductDetailsStep
                register={register}
                control={control}
                errors={errors}
                selectedType={selectedType}
                currency={currency}
                imagePreview={imagePreview}
                onImageChange={handleImageChange}
                onClearImage={clearImage}
              />
            )}

            {step === 2 && (
              <ProductComponentsStep
                product={isEditing ? editedProduct : { id: '__new__', name: formValues.name || '' }}
                allProducts={products}
                components={components}
                onChange={handleComponentsChange}
                error={errors.components?.message}
              />
            )}

            {step === 3 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="px-3 py-2">
                    <h4 className="text-sm font-semibold text-slate-800">Product details</h4>
                  </div>
                  {reviewRows.map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                      <span className="text-slate-500">{label}</span>
                      <span className="text-right font-medium text-slate-900">{value}</span>
                    </div>
                  ))}
                  <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                    <span className="text-slate-500">Product Image</span>
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Product"
                        className="h-10 w-10 rounded border border-slate-200 object-cover"
                      />
                    ) : (
                      <span className="text-slate-400">No image</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                  <div className="mb-2 flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-800">Components</h4>
                    <Badge variant={components.length > 0 ? 'blue' : 'slate'}>
                      {components.length} {components.length === 1 ? 'item' : 'items'}
                    </Badge>
                  </div>
                  {components.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No components. When this product is sold, no other stock will be deducted.
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {components.map((component) => (
                        <li
                          key={component.component_id}
                          className="flex items-center justify-between text-xs text-slate-700"
                        >
                          <span>{component.component_name}</span>
                          <span className="text-slate-500">× {component.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
              {step === 1 ? (
                <Button type="button" variant="secondary" onClick={requestLeave} disabled={isLoading}>
                  Back to Inventory
                </Button>
              ) : (
                <Button type="button" variant="secondary" onClick={() => setStep(step - 1)} disabled={isLoading}>
                  <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                  Back
                </Button>
              )}

              {step < wizardSteps.length ? (
                <Button type="button" onClick={goToNextStep} disabled={isLoading}>
                  Continue
                </Button>
              ) : (
                <Button type="submit" isLoading={isLoading}>
                  {isLoading ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Product'}
                </Button>
              )}
            </div>
          </FormWrapper>
        </div>
      </div>

      <ConfirmDialog
        isOpen={leaveConfirmOpen}
        onClose={() => setLeaveConfirmOpen(false)}
        onConfirm={confirmLeave}
        title="Discard your changes?"
        message="Your product details and components have not been saved yet. If you leave now, everything you entered will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        confirmVariant="danger"
      />
    </div>
  );
}

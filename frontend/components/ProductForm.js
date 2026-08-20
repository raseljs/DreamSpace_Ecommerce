'use client';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { api } from '@/lib/api';

const DEFAULT_IMAGE =
  '/images/products/charger.svg';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: '',
  brand: '',
  regularPrice: '',
  salePrice: '',
  purchasePrice: '',
  stock: 0,
  lowStockAlert: 5,
  images: [DEFAULT_IMAGE],
  shortDescription: '',
  description: '',
  warranty: '',
  featured: false,
  status: 'active',
  specifications: [],
};

function normalizeImages(images) {
  if (Array.isArray(images)) {
    return images
      .map((item) =>
        String(item).trim()
      )
      .filter(Boolean);
  }

  return String(images || '')
    .split(',')
    .map((item) =>
      item.trim()
    )
    .filter(Boolean);
}

export default function ProductForm({
  product,
  onSaved,
}) {
  const [form, setForm] =
    useState(EMPTY_PRODUCT);

  const [
    categories,
    setCategories,
  ] = useState([]);

  const [
    brands,
    setBrands,
  ] = useState([]);

  const [
    selectedFile,
    setSelectedFile,
  ] = useState(null);

  const [
    previewUrl,
    setPreviewUrl,
  ] = useState('');

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    message,
    setMessage,
  ] = useState('');

  const [
    error,
    setError,
  ] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      api('/categories'),
      api('/brands'),
    ])
      .then(
        ([
          categoryData,
          brandData,
        ]) => {
          if (!active) {
            return;
          }

          setCategories(
            categoryData.categories ||
              []
          );

          setBrands(
            brandData.brands || []
          );
        }
      )
      .catch((err) => {
        if (!active) {
          return;
        }

        setError(
          err.message ||
            'Failed to load categories and brands.'
        );
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!product) {
      setForm(
        EMPTY_PRODUCT
      );

      setSelectedFile(
        null
      );

      setPreviewUrl('');

      return;
    }

    setForm({
      ...EMPTY_PRODUCT,
      ...product,

      category:
        product.category?._id ||
        product.category ||
        '',

      brand:
        product.brand?._id ||
        product.brand ||
        '',

      images:
        Array.isArray(
          product.images
        ) &&
        product.images.length
          ? product.images
          : [DEFAULT_IMAGE],

      specifications:
        product.specifications ||
        [],
    });

    setSelectedFile(null);
    setPreviewUrl('');
  }, [product]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(
          previewUrl
        );
      }
    };
  }, [previewUrl]);

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((previous) => ({
      ...previous,

      [name]:
        type === 'checkbox'
          ? checked
          : value,
    }));
  };

  const handleImageSelect = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    setError('');
    setMessage('');

    if (!file) {
      setSelectedFile(null);

      if (previewUrl) {
        URL.revokeObjectURL(
          previewUrl
        );
      }

      setPreviewUrl('');

      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      setError(
        'Only JPG, JPEG, PNG, WEBP and GIF images are allowed.'
      );

      event.target.value =
        '';

      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        'Image size cannot be more than 5MB.'
      );

      event.target.value =
        '';

      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(
        previewUrl
      );
    }

    setSelectedFile(file);

    setPreviewUrl(
      URL.createObjectURL(
        file
      )
    );
  };

  const displayImage =
    useMemo(() => {
      if (previewUrl) {
        return previewUrl;
      }

      const images =
        normalizeImages(
          form.images
        );

      return (
        images[0] ||
        DEFAULT_IMAGE
      );
    }, [
      previewUrl,
      form.images,
    ]);

  const uploadSelectedImage =
    async () => {
      if (!selectedFile) {
        return null;
      }

      const formData =
        new FormData();

      formData.append(
        'image',
        selectedFile
      );

      const result =
        await api(
          '/admin/upload',
          {
            method: 'POST',
            body: formData,

            // Cloudinary-এর জন্য
            // 2 minutes
            timeout: 120000,
          }
        );

      if (!result?.url) {
        throw new Error(
          'Image upload failed. Cloudinary URL was not returned.'
        );
      }

      return result.url;
    };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      let finalImages =
        normalizeImages(
          form.images
        );

      /*
       * আগে Cloudinary upload হবে।
       * upload success না হলে
       * product save হবে না।
       */
      if (selectedFile) {
        const uploadedUrl =
          await uploadSelectedImage();

        finalImages = [
          uploadedUrl,

          ...finalImages.filter(
            (image) =>
              image &&
              image !==
                DEFAULT_IMAGE &&
              image !==
                uploadedUrl
          ),
        ];
      }

      if (
        !finalImages.length
      ) {
        finalImages = [
          DEFAULT_IMAGE,
        ];
      }

      const payload = {
        ...form,

        regularPrice:
          Number(
            form.regularPrice ||
              0
          ),

        salePrice:
          Number(
            form.salePrice ||
              0
          ),

        purchasePrice:
          Number(
            form.purchasePrice ||
              0
          ),

        stock:
          Number(
            form.stock || 0
          ),

        lowStockAlert:
          Number(
            form.lowStockAlert ||
              5
          ),

        images:
          finalImages,
      };

      const result =
        await api(
          product
            ? `/admin/products/${product._id}`
            : '/admin/products',

          {
            method:
              product
                ? 'PUT'
                : 'POST',

            body:
              JSON.stringify(
                payload
              ),

            timeout: 30000,
          }
        );

      setForm(
        (previous) => ({
          ...previous,

          ...(result.product ||
            {}),

          category:
            result.product
              ?.category?._id ||
            result.product
              ?.category ||
            previous.category,

          brand:
            result.product
              ?.brand?._id ||
            result.product
              ?.brand ||
            previous.brand,

          images:
            result.product
              ?.images?.length
              ? result.product
                  .images
              : finalImages,
        })
      );

      setSelectedFile(null);

      if (previewUrl) {
        URL.revokeObjectURL(
          previewUrl
        );

        setPreviewUrl('');
      }

      setMessage(
        product
          ? 'Product updated successfully'
          : 'Product created successfully'
      );

      onSaved?.(
        result.product
      );
    } catch (err) {
      console.error(
        'Product save error:',
        err
      );

      setError(
        err.message ||
          'Something went wrong.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="admin-form"
      onSubmit={
        handleSubmit
      }
    >
      {error && (
        <div className="alert full">
          {error}
        </div>
      )}

      {message && (
        <div className="alert success full">
          {message}
        </div>
      )}

      <div className="field full">
        <label>
          Product Name
        </label>

        <input
          className="input"
          name="name"
          required
          value={form.name}
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>SKU</label>

        <input
          className="input"
          name="sku"
          required
          value={form.sku}
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>Stock</label>

        <input
          className="input"
          type="number"
          min="0"
          name="stock"
          value={form.stock}
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>
          Category
        </label>

        <select
          className="select"
          name="category"
          value={
            form.category
          }
          onChange={
            handleChange
          }
          required
        >
          <option value="">
            Select category
          </option>

          {categories.map(
            (category) => (
              <option
                key={
                  category._id
                }
                value={
                  category._id
                }
              >
                {
                  category.name
                }
              </option>
            )
          )}
        </select>
      </div>

      <div className="field">
        <label>Brand</label>

        <select
          className="select"
          name="brand"
          value={form.brand}
          onChange={
            handleChange
          }
        >
          <option value="">
            No brand
          </option>

          {brands.map(
            (brand) => (
              <option
                key={
                  brand._id
                }
                value={
                  brand._id
                }
              >
                {brand.name}
              </option>
            )
          )}
        </select>
      </div>

      <div className="field">
        <label>
          Regular Price
        </label>

        <input
          className="input"
          type="number"
          min="0"
          name="regularPrice"
          required
          value={
            form.regularPrice
          }
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>
          Sale Price
        </label>

        <input
          className="input"
          type="number"
          min="0"
          name="salePrice"
          value={
            form.salePrice
          }
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>
          Purchase Price
        </label>

        <input
          className="input"
          type="number"
          min="0"
          name="purchasePrice"
          value={
            form.purchasePrice
          }
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>
          Low Stock Alert
        </label>

        <input
          className="input"
          type="number"
          min="0"
          name="lowStockAlert"
          value={
            form.lowStockAlert
          }
          onChange={
            handleChange
          }
        />
      </div>

      <div className="field full">
        <label>
          Upload Product Image
        </label>

        <input
          className="input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={
            handleImageSelect
          }
          disabled={saving}
        />

        <small>
          {selectedFile
            ? `Selected: ${selectedFile.name}`
            : 'JPG, PNG, WEBP or GIF. Maximum 5MB.'}
        </small>
      </div>

      <div className="field full">
        <label>
          Product Image Preview
        </label>

        <div
          style={{
            width: 180,
            height: 180,

            border:
              '1px solid #d8e0e8',

            borderRadius: 10,

            overflow:
              'hidden',

            background:
              '#fff',

            display:
              'flex',

            alignItems:
              'center',

            justifyContent:
              'center',
          }}
        >
          <img
            src={
              displayImage
            }
            alt="Product preview"

            style={{
              width:
                '100%',

              height:
                '100%',

              objectFit:
                'contain',
            }}
          />
        </div>
      </div>

      <div className="field full">
        <label>
          Image URL(s),
          comma separated
        </label>

        <input
          className="input"

          value={
            Array.isArray(
              form.images
            )
              ? form.images.join(
                  ', '
                )
              : form.images
          }

          onChange={(
            event
          ) =>
            setForm(
              (previous) => ({
                ...previous,

                images:
                  event.target
                    .value,
              })
            )
          }

          placeholder="Cloudinary image URL"

          disabled={saving}
        />
      </div>

      <div className="field full">
        <label>
          Short Description
        </label>

        <textarea
          className="textarea"
          rows="3"
          name="shortDescription"

          value={
            form.shortDescription
          }

          onChange={
            handleChange
          }
        />
      </div>

      <div className="field full">
        <label>
          Description
        </label>

        <textarea
          className="textarea"
          rows="5"
          name="description"

          value={
            form.description
          }

          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>
          Warranty
        </label>

        <input
          className="input"
          name="warranty"

          value={
            form.warranty
          }

          onChange={
            handleChange
          }
        />
      </div>

      <div className="field">
        <label>Status</label>

        <select
          className="select"
          name="status"

          value={
            form.status
          }

          onChange={
            handleChange
          }
        >
          <option value="active">
            Active
          </option>

          <option value="draft">
            Draft
          </option>

          <option value="archived">
            Archived
          </option>
        </select>
      </div>

      <label className="field">
        <input
          type="checkbox"
          name="featured"

          checked={
            form.featured
          }

          onChange={
            handleChange
          }
        />

        {' '}
        Featured on homepage
      </label>

      <div className="actions">
        <button
          type="submit"
          disabled={saving}
        >
          {saving
            ? selectedFile
              ? 'Uploading image & saving...'
              : 'Saving product...'
            : 'Save Product'}
        </button>
      </div>
    </form>
  );
}
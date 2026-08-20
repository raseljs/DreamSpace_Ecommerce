require('dotenv').config();

const express =
  require('express');

const cors =
  require('cors');

const bcrypt =
  require('bcryptjs');

const jwt =
  require('jsonwebtoken');

const multer =
  require('multer');

const {
  v2: cloudinary,
} = require('cloudinary');

const {
  connectDB,
} = require('./db');

const {
  auth,
  admin,
  optionalAuth,
} = require('./middleware/auth');

const {
  slugify,
  orderNumber,
  cleanPhone,
} = require('./utils');

const User =
  require('./models/User');

const Product =
  require('./models/Product');

const Category =
  require('./models/Category');

const Brand =
  require('./models/Brand');

const Order =
  require('./models/Order');

const Setting =
  require('./models/Setting');

const Review =
  require('./models/Review');

const Coupon =
  require('./models/Coupon');

const Banner =
  require('./models/Banner');

const app =
  express();

/* =============================
   CORS
============================= */

const allowedOrigins =
  (
    process.env.FRONTEND_URL ||
    'http://localhost:3000'
  )
    .split(',')
    .map((item) =>
      item.trim()
    )
    .filter(Boolean);

app.use(
  cors({
    origin(
      origin,
      callback
    ) {
      if (
        !origin ||
        allowedOrigins.includes(
          origin
        ) ||
        allowedOrigins.includes(
          '*'
        )
      ) {
        return callback(
          null,
          true
        );
      }

      return callback(
        new Error(
          `CORS blocked for origin: ${origin}`
        )
      );
    },

    credentials:
      true,
  })
);

app.use(
  express.json({
    limit: '2mb',
  })
);

/* =============================
   DATABASE
============================= */

app.use(
  async (
    req,
    res,
    next
  ) => {
    try {
      await connectDB();

      next();
    } catch (error) {
      console.error(
        'Database connection error:',
        error
      );

      res
        .status(500)
        .json({
          message:
            'Database connection failed',
        });
    }
  }
);

/* =============================
   BASIC
============================= */

app.get(
  '/',
  (req, res) => {
    res.json({
      name:
        'Dream Space IT E-commerce API',

      status:
        'ok',
    });
  }
);

app.get(
  '/api/health',

  (req, res) => {
    res.json({
      status:
        'ok',

      time:
        new Date().toISOString(),
    });
  }
);

/* =============================
   JWT
============================= */

const tokenFor = (
  user
) =>
  jwt.sign(
    {
      id: user._id,
      role:
        user.role,
    },

    process.env
      .JWT_SECRET,

    {
      expiresIn:
        '7d',
    }
  );

const publicUser = (
  user
) => ({
  _id:
    user._id,

  name:
    user.name,

  phone:
    user.phone,

  email:
    user.email,

  role:
    user.role,
});

/* =============================
   AUTH
============================= */

app.post(
  '/api/auth/register',

  async (
    req,
    res
  ) => {
    try {
      const {
        name,
        phone,
        email,
        password,
      } = req.body;

      if (
        !name ||
        !phone ||
        !password
      ) {
        return res
          .status(400)
          .json({
            message:
              'Name, phone and password are required',
          });
      }

      if (
        password.length <
        6
      ) {
        return res
          .status(400)
          .json({
            message:
              'Password must be at least 6 characters',
          });
      }

      const exists =
        await User.findOne(
          {
            $or: [
              {
                phone,
              },

              ...(email
                ? [
                    {
                      email:
                        String(
                          email
                        ).toLowerCase(),
                    },
                  ]
                : []),
            ],
          }
        );

      if (exists) {
        return res
          .status(409)
          .json({
            message:
              'Phone or email already registered',
          });
      }

      const user =
        await User.create(
          {
            name,
            phone,

            email:
              email ||
              undefined,

            password:
              await bcrypt.hash(
                password,
                10
              ),
          }
        );

      return res
        .status(201)
        .json({
          token:
            tokenFor(
              user
            ),

          user:
            publicUser(
              user
            ),
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.post(
  '/api/auth/login',

  async (
    req,
    res
  ) => {
    try {
      const {
        identifier,
        password,
      } = req.body;

      const id =
        String(
          identifier ||
            ''
        ).trim();

      const user =
        await User.findOne(
          {
            $or: [
              {
                phone:
                  id,
              },

              {
                email:
                  id.toLowerCase(),
              },
            ],
          }
        );

      if (
        !user ||
        !(await bcrypt.compare(
          password || '',
          user.password
        ))
      ) {
        return res
          .status(401)
          .json({
            message:
              'Invalid login credentials',
          });
      }

      if (
        !user.isActive
      ) {
        return res
          .status(403)
          .json({
            message:
              'This account is disabled',
          });
      }

      return res.json({
        token:
          tokenFor(
            user
          ),

        user:
          publicUser(
            user
          ),
      });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

/* =============================
   SETTINGS
============================= */

app.get(
  '/api/settings',

  async (
    req,
    res
  ) => {
    let settings =
      await Setting.findOne(
        {
          key:
            'main',
        }
      ).lean();

    if (!settings) {
      settings =
        await Setting.create(
          {
            key:
              'main',

            siteName:
              'Dream Space IT',

            phone:
              '01863840408',

            whatsapp:
              '01863840408',

            email:
              'dreamspaceit.official@gmail.com',

            address:
              'Rupganj, Narayanganj',

            facebook:
              'https://facebook.com/dreamspaceit',

            insideDhakaCharge:
              100,

            outsideDhakaCharge:
              150,

            bkashEnabled:
              true,

            nagadEnabled:
              true,

            heroTitle:
              'Smart gadgets. Better everyday.',

            heroSubtitle:
              'Original gadgets, transparent pricing and reliable support from Dream Space IT.',
          }
        );
    }

    return res.json({
      settings,
    });
  }
);

/* =============================
   CATEGORY + BRAND
============================= */

app.get(
  '/api/categories',

  async (
    req,
    res
  ) => {
    const categories =
      await Category.find(
        {
          active:
            true,
        }
      )
        .sort({
          sortOrder:
            1,

          name:
            1,
        })
        .lean();

    return res.json({
      categories,
    });
  }
);

app.get(
  '/api/brands',

  async (
    req,
    res
  ) => {
    const brands =
      await Brand.find(
        {
          active:
            true,
        }
      )
        .sort({
          name:
            1,
        })
        .lean();

    return res.json({
      brands,
    });
  }
);

/* =============================
   PRODUCTS
============================= */

app.get(
  '/api/products',

  async (
    req,
    res
  ) => {
    try {
      const {
        q,
        category,
        brand,
        minPrice,
        maxPrice,
        featured,
        sort = 'newest',
        page = 1,
        limit = 12,
      } = req.query;

      const filter = {
        status:
          'active',
      };

      if (
        featured ===
        'true'
      ) {
        filter.featured =
          true;
      }

      if (q) {
        filter.$text = {
          $search:
            q,
        };
      }

      if (category) {
        const categoryDoc =
          await Category.findOne(
            {
              $or: [
                {
                  name:
                    category,
                },

                {
                  slug:
                    category,
                },
              ],
            }
          );

        if (
          categoryDoc
        ) {
          filter.category =
            categoryDoc._id;
        } else {
          filter._id =
            null;
        }
      }

      if (brand) {
        const brandDoc =
          await Brand.findOne(
            {
              $or: [
                {
                  name:
                    brand,
                },

                {
                  slug:
                    brand,
                },
              ],
            }
          );

        if (brandDoc) {
          filter.brand =
            brandDoc._id;
        } else {
          filter._id =
            null;
        }
      }

      if (
        minPrice ||
        maxPrice
      ) {
        filter.regularPrice =
          {};

        if (minPrice) {
          filter.regularPrice.$gte =
            Number(
              minPrice
            );
        }

        if (maxPrice) {
          filter.regularPrice.$lte =
            Number(
              maxPrice
            );
        }
      }

      const sortMap = {
        newest: {
          createdAt:
            -1,
        },

        price_asc: {
          salePrice:
            1,

          regularPrice:
            1,
        },

        price_desc: {
          salePrice:
            -1,

          regularPrice:
            -1,
        },

        name: {
          name:
            1,
        },
      };

      const currentPage =
        Math.max(
          1,
          Number(
            page
          )
        );

      const pageLimit =
        Math.min(
          100,

          Math.max(
            1,
            Number(
              limit
            )
          )
        );

      const total =
        await Product.countDocuments(
          filter
        );

      const products =
        await Product.find(
          filter
        )
          .populate(
            'category',
            'name slug'
          )
          .populate(
            'brand',
            'name slug'
          )
          .sort(
            sortMap[
              sort
            ] ||
              sortMap.newest
          )
          .skip(
            (currentPage -
              1) *
              pageLimit
          )
          .limit(
            pageLimit
          )
          .lean();

      return res.json({
        products,
        total,

        page:
          currentPage,

        pages:
          Math.ceil(
            total /
              pageLimit
          ) || 1,
      });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.get(
  '/api/products/:slug',

  async (
    req,
    res
  ) => {
    const product =
      await Product.findOne(
        {
          slug:
            req.params
              .slug,

          status:
            'active',
        }
      )
        .populate(
          'category',
          'name slug'
        )
        .populate(
          'brand',
          'name slug'
        )
        .lean();

    if (!product) {
      return res
        .status(404)
        .json({
          message:
            'Product not found',
        });
    }

    return res.json({
      product,
    });
  }
);

/* =============================
   REVIEWS
============================= */

app.get(
  '/api/products/:id/reviews',

  async (
    req,
    res
  ) => {
    const reviews =
      await Review.find(
        {
          product:
            req.params.id,

          status:
            'approved',
        }
      )
        .sort({
          createdAt:
            -1,
        })
        .lean();

    return res.json({
      reviews,
    });
  }
);

app.post(
  '/api/products/:id/reviews',

  auth,

  async (
    req,
    res
  ) => {
    try {
      const rating =
        Number(
          req.body.rating
        );

      const comment =
        String(
          req.body
            .comment ||
            ''
        ).trim();

      if (
        rating < 1 ||
        rating > 5 ||
        !comment
      ) {
        return res
          .status(400)
          .json({
            message:
              'Rating and comment are required',
          });
      }

      const review =
        await Review.findOneAndUpdate(
          {
            product:
              req.params.id,

            user:
              req.user._id,
          },

          {
            $set: {
              name:
                req.user.name,

              rating,

              comment,

              status:
                'approved',
            },
          },

          {
            new:
              true,

            upsert:
              true,

            runValidators:
              true,
          }
        );

      return res
        .status(201)
        .json({
          review,
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

/* =============================
   BANNERS
============================= */

app.get(
  '/api/banners',

  async (
    req,
    res
  ) => {
    const banners =
      await Banner.find(
        {
          active:
            true,
        }
      )
        .sort({
          sortOrder:
            1,
        })
        .lean();

    return res.json({
      banners,
    });
  }
);

/* =============================
   COUPON
============================= */

app.post(
  '/api/coupons/validate',

  async (
    req,
    res
  ) => {
    const code =
      String(
        req.body.code ||
          ''
      )
        .trim()
        .toUpperCase();

    const subtotal =
      Number(
        req.body
          .subtotal ||
          0
      );

    const now =
      new Date();

    const coupon =
      await Coupon.findOne(
        {
          code,

          active:
            true,
        }
      );

    if (
      !coupon ||
      (coupon.startsAt &&
        coupon.startsAt >
          now) ||
      (coupon.expiresAt &&
        coupon.expiresAt <
          now) ||
      coupon.minOrder >
        subtotal ||
      (coupon.usageLimit >
        0 &&
        coupon.used >=
          coupon.usageLimit)
    ) {
      return res
        .status(404)
        .json({
          message:
            'Coupon is not valid',
        });
    }

    let discount =
      coupon.type ===
      'percent'
        ? subtotal *
          (coupon.value /
            100)
        : coupon.value;

    if (
      coupon.maxDiscount >
      0
    ) {
      discount =
        Math.min(
          discount,
          coupon.maxDiscount
        );
    }

    discount =
      Math.min(
        discount,
        subtotal
      );

    return res.json({
      coupon: {
        code:
          coupon.code,

        type:
          coupon.type,

        value:
          coupon.value,
      },

      discount:
        Math.round(
          discount
        ),
    });
  }
);

/* =============================
   ORDERS
============================= */

app.post(
  '/api/orders',

  optionalAuth,

  async (
    req,
    res
  ) => {
    try {
      const {
        customer,
        items,
        deliveryArea,
        paymentMethod = 'cod',
        transactionId,
        note,
        couponCode,
      } = req.body;

      if (
        !customer?.name ||
        !customer?.phone ||
        !customer?.address
      ) {
        return res
          .status(400)
          .json({
            message:
              'Name, phone and address are required',
          });
      }

      if (
        !Array.isArray(
          items
        ) ||
        !items.length
      ) {
        return res
          .status(400)
          .json({
            message:
              'Cart is empty',
          });
      }

      const settings =
        await Setting.findOne(
          {
            key:
              'main',
          }
        );

      const ids =
        items.map(
          (item) =>
            item.product
        );

      const products =
        await Product.find(
          {
            _id: {
              $in:
                ids,
            },

            status:
              'active',
          }
        );

      const productMap =
        new Map(
          products.map(
            (product) => [
              String(
                product._id
              ),

              product,
            ]
          )
        );

      let subtotal = 0;

      const orderItems =
        [];

      for (
        const item
        of items
      ) {
        const product =
          productMap.get(
            String(
              item.product
            )
          );

        if (!product) {
          throw new Error(
            'One or more products are unavailable'
          );
        }

        const qty =
          Math.max(
            1,

            Number(
              item.qty ||
                1
            )
          );

        if (
          product.stock <
          qty
        ) {
          throw new Error(
            `${product.name} does not have enough stock`
          );
        }

        const price =
          product.salePrice >
          0
            ? product.salePrice
            : product.regularPrice;

        subtotal +=
          price * qty;

        orderItems.push(
          {
            product:
              product._id,

            name:
              product.name,

            sku:
              product.sku,

            image:
              product
                .images?.[0],

            price,

            qty,
          }
        );
      }

      const deliveryCharge =
        deliveryArea ===
        'inside_dhaka'
          ? Number(
              settings
                ?.insideDhakaCharge ||
                100
            )
          : Number(
              settings
                ?.outsideDhakaCharge ||
                150
            );

      let discount = 0;

      let appliedCoupon =
        null;

      if (couponCode) {
        const coupon =
          await Coupon.findOne(
            {
              code:
                String(
                  couponCode
                ).toUpperCase(),

              active:
                true,
            }
          );

        const now =
          new Date();

        if (
          coupon &&
          (!coupon.startsAt ||
            coupon.startsAt <=
              now) &&
          (!coupon.expiresAt ||
            coupon.expiresAt >=
              now) &&
          coupon.minOrder <=
            subtotal &&
          (coupon.usageLimit <=
            0 ||
            coupon.used <
              coupon.usageLimit)
        ) {
          discount =
            coupon.type ===
            'percent'
              ? subtotal *
                (coupon.value /
                  100)
              : coupon.value;

          if (
            coupon.maxDiscount >
            0
          ) {
            discount =
              Math.min(
                discount,
                coupon.maxDiscount
              );
          }

          discount =
            Math.round(
              Math.min(
                discount,
                subtotal
              )
            );

          appliedCoupon =
            coupon;
        }
      }

      const order =
        await Order.create(
          {
            orderNumber:
              orderNumber(),

            user:
              req.user?._id ||
              null,

            customer: {
              name:
                customer.name,

              phone:
                customer.phone,

              email:
                customer.email ||
                '',

              address:
                customer.address,
            },

            items:
              orderItems,

            subtotal,

            deliveryArea,

            deliveryCharge,

            discount,

            total:
              subtotal +
              deliveryCharge -
              discount,

            paymentMethod,

            transactionId:
              transactionId ||
              '',

            paymentStatus:
              paymentMethod ===
              'cod'
                ? 'unpaid'
                : transactionId
                  ? 'pending_verification'
                  : 'unpaid',

            status:
              'pending',

            note,

            statusHistory: [
              {
                status:
                  'pending',

                note:
                  appliedCoupon
                    ? `Order placed with coupon ${appliedCoupon.code}`
                    : 'Order placed',
              },
            ],
          }
        );

      if (
        appliedCoupon
      ) {
        await Coupon.updateOne(
          {
            _id:
              appliedCoupon._id,
          },

          {
            $inc: {
              used:
                1,
            },
          }
        );
      }

      for (
        const item
        of orderItems
      ) {
        await Product.updateOne(
          {
            _id:
              item.product,
          },

          {
            $inc: {
              stock:
                -item.qty,
            },
          }
        );
      }

      return res
        .status(201)
        .json({
          order,
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.get(
  '/api/orders/track/:orderNumber',

  async (
    req,
    res
  ) => {
    const order =
      await Order.findOne(
        {
          orderNumber:
            req.params
              .orderNumber,
        }
      ).lean();

    if (
      !order ||
      cleanPhone(
        order.customer
          ?.phone
      ) !==
        cleanPhone(
          req.query.phone ||
            ''
        )
    ) {
      return res
        .status(404)
        .json({
          message:
            'Order not found. Check order number and phone.',
        });
    }

    return res.json({
      order,
    });
  }
);

app.get(
  '/api/orders/my',

  auth,

  async (
    req,
    res
  ) => {
    const orders =
      await Order.find(
        {
          user:
            req.user._id,
        }
      )
        .sort({
          createdAt:
            -1,
        })
        .lean();

    return res.json({
      orders,
    });
  }
);

/* =============================
   ADMIN DASHBOARD
============================= */

app.get(
  '/api/admin/dashboard',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const [
      totalOrders,
      totalProducts,
      totalCustomers,
      salesAggregate,
      statusAggregate,
      lowStock,
      outOfStock,
    ] =
      await Promise.all([
        Order.countDocuments(),

        Product.countDocuments(),

        User.countDocuments(
          {
            role:
              'customer',
          }
        ),

        Order.aggregate([
          {
            $match: {
              status:
                'delivered',
            },
          },

          {
            $group: {
              _id:
                null,

              total: {
                $sum:
                  '$total',
              },
            },
          },
        ]),

        Order.aggregate([
          {
            $group: {
              _id:
                '$status',

              count: {
                $sum:
                  1,
              },
            },
          },
        ]),

        Product.countDocuments(
          {
            $expr: {
              $lte: [
                '$stock',
                '$lowStockAlert',
              ],
            },

            stock: {
              $gt:
                0,
            },
          }
        ),

        Product.countDocuments(
          {
            stock:
              0,
          }
        ),
      ]);

    const start =
      new Date();

    start.setHours(
      0,
      0,
      0,
      0
    );

    const today =
      await Order.find(
        {
          createdAt: {
            $gte:
              start,
          },
        }
      ).lean();

    return res.json({
      totalSales:
        salesAggregate[0]
          ?.total || 0,

      totalOrders,

      totalProducts,

      totalCustomers,

      statusCounts:
        Object.fromEntries(
          statusAggregate.map(
            (item) => [
              item._id,
              item.count,
            ]
          )
        ),

      lowStock,

      outOfStock,

      todayOrders:
        today.length,

      todaySales:
        today
          .filter(
            (item) =>
              item.status !==
              'cancelled'
          )
          .reduce(
            (
              total,
              item
            ) =>
              total +
              item.total,

            0
          ),
    });
  }
);

/* =============================
   ADMIN PRODUCTS
============================= */

app.get(
  '/api/admin/products',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const limit =
      Math.min(
        500,

        Number(
          req.query.limit ||
            100
        )
      );

    const products =
      await Product.find()
        .populate(
          'category',
          'name'
        )
        .populate(
          'brand',
          'name'
        )
        .sort({
          createdAt:
            -1,
        })
        .limit(limit)
        .lean();

    return res.json({
      products,
    });
  }
);

app.get(
  '/api/admin/products/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const product =
      await Product.findById(
        req.params.id
      )
        .populate(
          'category',
          'name'
        )
        .populate(
          'brand',
          'name'
        )
        .lean();

    if (!product) {
      return res
        .status(404)
        .json({
          message:
            'Product not found',
        });
    }

    return res.json({
      product,
    });
  }
);

app.post(
  '/api/admin/products',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const payload = {
        ...req.body,

        slug:
          slugify(
            req.body.slug ||
              req.body.name
          ),
      };

      const baseSlug =
        payload.slug;

      let number = 1;

      while (
        await Product.exists(
          {
            slug:
              payload.slug,
          }
        )
      ) {
        payload.slug =
          `${baseSlug}-${number++}`;
      }

      const product =
        await Product.create(
          payload
        );

      const populated =
        await Product.findById(
          product._id
        )
          .populate(
            'category',
            'name slug'
          )
          .populate(
            'brand',
            'name slug'
          )
          .lean();

      return res
        .status(201)
        .json({
          product:
            populated,
        });
    } catch (error) {
      console.error(
        'Create Product Error:',
        error
      );

      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.put(
  '/api/admin/products/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const payload = {
        ...req.body,
      };

      delete payload._id;

      delete payload
        .createdAt;

      delete payload
        .updatedAt;

      if (
        payload.name &&
        !payload.slug
      ) {
        payload.slug =
          slugify(
            payload.name
          );
      }

      const product =
        await Product.findByIdAndUpdate(
          req.params.id,

          payload,

          {
            new:
              true,

            runValidators:
              true,
          }
        )
          .populate(
            'category',
            'name slug'
          )
          .populate(
            'brand',
            'name slug'
          );

      if (!product) {
        return res
          .status(404)
          .json({
            message:
              'Product not found',
          });
      }

      return res.json({
        product,
      });
    } catch (error) {
      console.error(
        'Update Product Error:',
        error
      );

      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.delete(
  '/api/admin/products/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    await Product.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      ok:
        true,
    });
  }
);

/* =============================
   ADMIN ORDERS
============================= */

app.get(
  '/api/admin/orders',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const orders =
      await Order.find()
        .sort({
          createdAt:
            -1,
        })
        .limit(
          Math.min(
            500,

            Number(
              req.query.limit ||
                100
            )
          )
        )
        .lean();

    return res.json({
      orders,
    });
  }
);

app.put(
  '/api/admin/orders/:id/status',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const status =
      req.body.status;

    const order =
      await Order.findByIdAndUpdate(
        req.params.id,

        {
          $set: {
            status,
          },

          $push: {
            statusHistory: {
              status,

              note:
                req.body.note ||
                '',
            },
          },
        },

        {
          new:
            true,
        }
      );

    if (!order) {
      return res
        .status(404)
        .json({
          message:
            'Order not found',
        });
    }

    return res.json({
      order,
    });
  }
);

/* =============================
   ADMIN CATEGORIES
============================= */

app.post(
  '/api/admin/categories',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const name =
        String(
          req.body.name ||
            ''
        ).trim();

      if (!name) {
        return res
          .status(400)
          .json({
            message:
              'Category name is required',
          });
      }

      const category =
        await Category.create(
          {
            name,

            slug:
              slugify(
                name
              ),
          }
        );

      return res
        .status(201)
        .json({
          category,
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.delete(
  '/api/admin/categories/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    await Category.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      ok:
        true,
    });
  }
);

/* =============================
   ADMIN BRANDS
============================= */

app.post(
  '/api/admin/brands',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const name =
        String(
          req.body.name ||
            ''
        ).trim();

      if (!name) {
        return res
          .status(400)
          .json({
            message:
              'Brand name is required',
          });
      }

      const brand =
        await Brand.create(
          {
            name,

            slug:
              slugify(
                name
              ),
          }
        );

      return res
        .status(201)
        .json({
          brand,
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.delete(
  '/api/admin/brands/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    await Brand.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      ok:
        true,
    });
  }
);

/* =============================
   ADMIN CUSTOMERS
============================= */

app.get(
  '/api/admin/customers',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const users =
      await User.find(
        {
          role:
            'customer',
        }
      )
        .select(
          '-password'
        )
        .sort({
          createdAt:
            -1,
        })
        .lean();

    return res.json({
      users,
    });
  }
);

/* =============================
   ADMIN SETTINGS
============================= */

app.put(
  '/api/admin/settings',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const settings =
      await Setting.findOneAndUpdate(
        {
          key:
            'main',
        },

        {
          $set: {
            ...req.body,

            key:
              'main',
          },
        },

        {
          new:
            true,

          upsert:
            true,

          runValidators:
            true,
        }
      );

    return res.json({
      settings,
    });
  }
);

/* =============================
   ADMIN REVIEWS
============================= */

app.get(
  '/api/admin/reviews',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const reviews =
      await Review.find()
        .populate(
          'product',
          'name'
        )
        .sort({
          createdAt:
            -1,
        })
        .lean();

    return res.json({
      reviews,
    });
  }
);

app.put(
  '/api/admin/reviews/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const review =
      await Review.findByIdAndUpdate(
        req.params.id,

        {
          $set: {
            status:
              req.body
                .status,
          },
        },

        {
          new:
            true,
        }
      );

    return res.json({
      review,
    });
  }
);

app.delete(
  '/api/admin/reviews/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    await Review.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      ok:
        true,
    });
  }
);

/* =============================
   ADMIN COUPONS
============================= */

app.get(
  '/api/admin/coupons',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const coupons =
      await Coupon.find()
        .sort({
          createdAt:
            -1,
        })
        .lean();

    return res.json({
      coupons,
    });
  }
);

app.post(
  '/api/admin/coupons',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const coupon =
        await Coupon.create(
          {
            ...req.body,

            code:
              String(
                req.body
                  .code ||
                  ''
              ).toUpperCase(),
          }
        );

      return res
        .status(201)
        .json({
          coupon,
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.delete(
  '/api/admin/coupons/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    await Coupon.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      ok:
        true,
    });
  }
);

/* =============================
   ADMIN BANNERS
============================= */

app.get(
  '/api/admin/banners',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const banners =
      await Banner.find()
        .sort({
          sortOrder:
            1,
        })
        .lean();

    return res.json({
      banners,
    });
  }
);

app.post(
  '/api/admin/banners',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const banner =
        await Banner.create(
          req.body
        );

      return res
        .status(201)
        .json({
          banner,
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

app.delete(
  '/api/admin/banners/:id',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    await Banner.findByIdAndDelete(
      req.params.id
    );

    return res.json({
      ok:
        true,
    });
  }
);

/* =============================
   ADMIN USERS
============================= */

app.get(
  '/api/admin/admin-users',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    const users =
      await User.find(
        {
          role:
            'admin',
        }
      )
        .select(
          '-password'
        )
        .sort({
          createdAt:
            -1,
        })
        .lean();

    return res.json({
      users,
    });
  }
);

app.post(
  '/api/admin/admin-users',

  auth,
  admin,

  async (
    req,
    res
  ) => {
    try {
      const {
        name,
        phone,
        email,
        password,
      } = req.body;

      if (
        !name ||
        !phone ||
        !email ||
        !password
      ) {
        return res
          .status(400)
          .json({
            message:
              'All fields are required',
          });
      }

      const existing =
        await User.findOne(
          {
            $or: [
              {
                email:
                  email.toLowerCase(),
              },

              {
                phone,
              },
            ],
          }
        );

      if (existing) {
        return res
          .status(409)
          .json({
            message:
              'Email or phone already exists',
          });
      }

      const user =
        await User.create(
          {
            name,
            phone,

            email:
              email.toLowerCase(),

            password:
              await bcrypt.hash(
                password,
                10
              ),

            role:
              'admin',

            isActive:
              true,
          }
        );

      return res
        .status(201)
        .json({
          user:
            publicUser(
              user
            ),
        });
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        });
    }
  }
);

/* =============================
   CLOUDINARY IMAGE UPLOAD
============================= */

const productImageUpload =
  multer({
    storage:
      multer.memoryStorage(),

    limits: {
      fileSize:
        5 *
        1024 *
        1024,
    },

    fileFilter(
      req,
      file,
      callback
    ) {
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
      ];

      if (
        !allowedTypes.includes(
          file.mimetype
        )
      ) {
        return callback(
          new Error(
            'Only JPG, JPEG, PNG, WEBP and GIF images are allowed'
          )
        );
      }

      return callback(
        null,
        true
      );
    },
  });

function runProductUpload(
  req,
  res,
  next
) {
  productImageUpload.single(
    'image'
  )(
    req,
    res,

    (error) => {
      if (
        error instanceof
        multer.MulterError
      ) {
        if (
          error.code ===
          'LIMIT_FILE_SIZE'
        ) {
          return res
            .status(400)
            .json({
              message:
                'Image size cannot be more than 5MB',
            });
        }

        return res
          .status(400)
          .json({
            message:
              error.message,
          });
      }

      if (error) {
        return res
          .status(400)
          .json({
            message:
              error.message,
          });
      }

      return next();
    }
  );
}

app.post(
  '/api/admin/upload',

  auth,
  admin,
  runProductUpload,

  async (
    req,
    res
  ) => {
    try {
      const {
        CLOUDINARY_CLOUD_NAME,
        CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET,
      } = process.env;

      if (
        !CLOUDINARY_CLOUD_NAME ||
        !CLOUDINARY_API_KEY ||
        !CLOUDINARY_API_SECRET
      ) {
        return res
          .status(500)
          .json({
            message:
              'Cloudinary configuration missing in backend/.env. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
          });
      }

      if (!req.file) {
        return res
          .status(400)
          .json({
            message:
              'No product image selected',
          });
      }

      cloudinary.config({
        cloud_name:
          CLOUDINARY_CLOUD_NAME,

        api_key:
          CLOUDINARY_API_KEY,

        api_secret:
          CLOUDINARY_API_SECRET,

        secure:
          true,
      });

      console.log(
        `Starting Cloudinary upload: ${req.file.originalname} (${req.file.size} bytes)`
      );

      const result =
        await new Promise(
          (
            resolve,
            reject
          ) => {
            let settled =
              false;

            let uploadStream;

            const finish = (
              callback,
              value
            ) => {
              if (settled) {
                return;
              }

              settled =
                true;

              clearTimeout(
                timer
              );

              callback(
                value
              );
            };

            const timer =
              setTimeout(
                () => {
                  if (
                    uploadStream &&
                    typeof uploadStream.destroy ===
                      'function'
                  ) {
                    uploadStream.destroy();
                  }

                  finish(
                    reject,

                    new Error(
                      'Cloudinary upload timed out after 90 seconds'
                    )
                  );
                },

                90000
              );

            uploadStream =
              cloudinary.uploader.upload_stream(
                {
                  folder:
                    'dreamspaceit/products',

                  resource_type:
                    'image',

                  unique_filename:
                    true,

                  overwrite:
                    false,
                },

                (
                  error,
                  uploadResult
                ) => {
                  if (error) {
                    return finish(
                      reject,
                      error
                    );
                  }

                  return finish(
                    resolve,
                    uploadResult
                  );
                }
              );

            uploadStream.on(
              'error',

              (error) => {
                finish(
                  reject,
                  error
                );
              }
            );

            uploadStream.end(
              req.file.buffer
            );
          }
        );

      if (
        !result
          ?.secure_url
      ) {
        return res
          .status(500)
          .json({
            message:
              'Cloudinary did not return an image URL',
          });
      }

      console.log(
        'Cloudinary upload successful:',
        result.secure_url
      );

      return res
        .status(200)
        .json({
          success:
            true,

          url:
            result.secure_url,

          secureUrl:
            result.secure_url,

          publicId:
            result.public_id,

          width:
            result.width,

          height:
            result.height,

          format:
            result.format,

          bytes:
            result.bytes,
        });
    } catch (error) {
      console.error(
        'Cloudinary upload error:',
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            'Cloudinary image upload failed',
        });
    }
  }
);

/* =============================
   404
============================= */

app.use(
  (
    req,
    res
  ) => {
    return res
      .status(404)
      .json({
        message:
          `API route not found: ${req.method} ${req.originalUrl}`,
      });
  }
);

/* =============================
   GLOBAL ERROR HANDLER
============================= */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      'Server Error:',
      error
    );

    return res
      .status(
        error.status ||
          500
      )
      .json({
        message:
          error.message ||
          'Server error',
      });
  }
);

module.exports =
  app;
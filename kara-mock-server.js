
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/images', express.static('public/images'));

// Mock Data
const categories = [
  {
    id: 1,
    code: 'PEN',
    name: 'خودکار و خودنویس',
    name_en: 'Pens',
    parent_id: null,
    is_active: true,
    sort_order: 1,
    color: '#FF6B6B',
    icon: '🖊️',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'PENCIL',
    name: 'مداد و مداد رنگی',
    name_en: 'Pencils',
    parent_id: null,
    is_active: true,
    sort_order: 2,
    color: '#4ECDC4',
    icon: '✏️',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 3,
    code: 'NOTEBOOK',
    name: 'دفتر و کاغذ',
    name_en: 'Notebooks',
    parent_id: null,
    is_active: true,
    sort_order: 3,
    color: '#45B7D1',
    icon: '📓',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 4,
    code: 'ERASER',
    name: 'پاک کن و اصلاح کننده',
    name_en: 'Erasers',
    parent_id: null,
    is_active: true,
    sort_order: 4,
    color: '#F7DC6F',
    icon: '🧽',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 5,
    code: 'RULER',
    name: 'خط کش و ابزار هندسی',
    name_en: 'Rulers',
    parent_id: null,
    is_active: true,
    sort_order: 5,
    color: '#BB8FCE',
    icon: '📏',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 6,
    code: 'MARKER',
    name: 'ماژیک و هایلایتر',
    name_en: 'Markers',
    parent_id: null,
    is_active: true,
    sort_order: 6,
    color: '#85C1E9',
    icon: '🖍️',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

const brands = [
  {
    id: 1,
    code: 'PILOT',
    name: 'پایلوت',
    name_en: 'Pilot',
    logo_url: '/images/brands/pilot.png',
    is_active: true,
    country: 'Japan',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'BIC',
    name: 'بیک',
    name_en: 'BIC',
    logo_url: '/images/brands/bic.png',
    is_active: true,
    country: 'France',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 3,
    code: 'FABER',
    name: 'فابر کاستل',
    name_en: 'Faber-Castell',
    logo_url: '/images/brands/faber.png',
    is_active: true,
    country: 'Germany',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 4,
    code: 'STAEDTLER',
    name: 'استدلر',
    name_en: 'Staedtler',
    logo_url: '/images/brands/staedtler.png',
    is_active: true,
    country: 'Germany',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 5,
    code: 'ZEBRA',
    name: 'زبرا',
    name_en: 'Zebra',
    logo_url: '/images/brands/zebra.png',
    is_active: true,
    country: 'Japan',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

const products = [
  {
    id: 1,
    code: 'PEN001',
    name: 'خودکار پایلوت G2 آبی',
    name_en: 'Pilot G2 Blue Pen',
    description: 'خودکار ژل پایلوت G2 با جوهر آبی و نوک 0.7 میلی‌متری',
    category_id: 1,
    brand_id: 1,
    sku: 'PIL-G2-BLU-07',
    barcode: '1234567890123',
    weight: 15.5,
    dimensions: '14.5x1.2x1.2',
    color: 'آبی',
    material: 'پلاستیک',
    is_active: true,
    is_featured: true,
    min_order_quantity: 12,
    package_quantity: 12,
    images: [
      '/images/products/pen001-1.jpg',
      '/images/products/pen001-2.jpg'
    ],
    tags: ['خودکار', 'ژل', 'پایلوت', 'آبی'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'PEN002',
    name: 'خودکار بیک کریستال قرمز',
    name_en: 'BIC Cristal Red Pen',
    description: 'خودکار کلاسیک بیک کریستال با جوهر قرمز',
    category_id: 1,
    brand_id: 2,
    sku: 'BIC-CRS-RED',
    barcode: '1234567890124',
    weight: 8.2,
    dimensions: '15.5x0.8x0.8',
    color: 'قرمز',
    material: 'پلاستیک',
    is_active: true,
    is_featured: false,
    min_order_quantity: 50,
    package_quantity: 50,
    images: [
      '/images/products/pen002-1.jpg'
    ],
    tags: ['خودکار', 'بیک', 'قرمز', 'کلاسیک'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 3,
    code: 'PENCIL001',
    name: 'مداد فابر کاستل HB',
    name_en: 'Faber-Castell HB Pencil',
    description: 'مداد چوبی فابر کاستل درجه HB با پاک کن',
    category_id: 2,
    brand_id: 3,
    sku: 'FAB-HB-ERA',
    barcode: '1234567890125',
    weight: 6.5,
    dimensions: '17.5x0.7x0.7',
    color: 'زرد',
    material: 'چوب و گرافیت',
    is_active: true,
    is_featured: true,
    min_order_quantity: 144,
    package_quantity: 144,
    images: [
      '/images/products/pencil001-1.jpg'
    ],
    tags: ['مداد', 'فابر کاستل', 'HB', 'پاک کن'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 4,
    code: 'NOTEBOOK001',
    name: 'دفتر 100 برگ خط دار',
    name_en: '100 Page Lined Notebook',
    description: 'دفتر 100 برگ با خط‌های راهنما و جلد مقوایی',
    category_id: 3,
    brand_id: null,
    sku: 'NB-100-LIN',
    barcode: '1234567890126',
    weight: 180.0,
    dimensions: '21x14.8x1.2',
    color: 'آبی',
    material: 'کاغذ و مقوا',
    is_active: true,
    is_featured: false,
    min_order_quantity: 20,
    package_quantity: 20,
    images: [
      '/images/products/notebook001-1.jpg'
    ],
    tags: ['دفتر', 'خط دار', '100 برگ'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 5,
    code: 'ERASER001',
    name: 'پاک کن استدلر سفید',
    name_en: 'Staedtler White Eraser',
    description: 'پاک کن سفید استدلر برای مداد و مداد رنگی',
    category_id: 4,
    brand_id: 4,
    sku: 'STA-ERA-WHT',
    barcode: '1234567890127',
    weight: 12.0,
    dimensions: '6x2x1',
    color: 'سفید',
    material: 'لاستیک',
    is_active: true,
    is_featured: false,
    min_order_quantity: 24,
    package_quantity: 24,
    images: [
      '/images/products/eraser001-1.jpg'
    ],
    tags: ['پاک کن', 'استدلر', 'سفید'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 6,
    code: 'RULER001',
    name: 'خط کش 30 سانتی شفاف',
    name_en: '30cm Transparent Ruler',
    description: 'خط کش 30 سانتی‌متری شفاف با اعداد واضح',
    category_id: 5,
    brand_id: null,
    sku: 'RUL-30-TRA',
    barcode: '1234567890128',
    weight: 25.0,
    dimensions: '31x3x0.3',
    color: 'شفاف',
    material: 'پلاستیک',
    is_active: true,
    is_featured: false,
    min_order_quantity: 50,
    package_quantity: 50,
    images: [
      '/images/products/ruler001-1.jpg'
    ],
    tags: ['خط کش', '30 سانتی', 'شفاف'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 7,
    code: 'MARKER001',
    name: 'ماژیک زبرا مشکی',
    name_en: 'Zebra Black Marker',
    description: 'ماژیک دائمی زبرا با نوک ضخیم و جوهر مشکی',
    category_id: 6,
    brand_id: 5,
    sku: 'ZEB-MAR-BLK',
    barcode: '1234567890129',
    weight: 18.5,
    dimensions: '14x1.5x1.5',
    color: 'مشکی',
    material: 'پلاستیک',
    is_active: true,
    is_featured: true,
    min_order_quantity: 12,
    package_quantity: 12,
    images: [
      '/images/products/marker001-1.jpg'
    ],
    tags: ['ماژیک', 'زبرا', 'مشکی', 'دائمی'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 8,
    code: 'PENCIL002',
    name: 'مداد رنگی فابر کاستل 24 رنگ',
    name_en: 'Faber-Castell 24 Color Pencils',
    description: 'ست مداد رنگی فابر کاستل 24 رنگ در جعبه فلزی',
    category_id: 2,
    brand_id: 3,
    sku: 'FAB-COL-24',
    barcode: '1234567890130',
    weight: 320.0,
    dimensions: '19x10x2',
    color: 'رنگارنگ',
    material: 'چوب و رنگدانه',
    is_active: true,
    is_featured: true,
    min_order_quantity: 6,
    package_quantity: 6,
    images: [
      '/images/products/pencil002-1.jpg',
      '/images/products/pencil002-2.jpg'
    ],
    tags: ['مداد رنگی', 'فابر کاستل', '24 رنگ', 'جعبه فلزی'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

const prices = [
  // خودکار پایلوت G2
  { id: 1, product_id: 1, price_type: 'wholesale', price: 15000, currency: 'IRR', min_quantity: 12, max_quantity: 99, is_active: true },
  { id: 2, product_id: 1, price_type: 'wholesale', price: 14000, currency: 'IRR', min_quantity: 100, max_quantity: 499, is_active: true },
  { id: 3, product_id: 1, price_type: 'wholesale', price: 13000, currency: 'IRR', min_quantity: 500, max_quantity: null, is_active: true },
  { id: 4, product_id: 1, price_type: 'retail', price: 18000, currency: 'IRR', min_quantity: 1, max_quantity: 11, is_active: true },
  
  // خودکار بیک
  { id: 5, product_id: 2, price_type: 'wholesale', price: 3500, currency: 'IRR', min_quantity: 50, max_quantity: 199, is_active: true },
  { id: 6, product_id: 2, price_type: 'wholesale', price: 3200, currency: 'IRR', min_quantity: 200, max_quantity: 999, is_active: true },
  { id: 7, product_id: 2, price_type: 'wholesale', price: 3000, currency: 'IRR', min_quantity: 1000, max_quantity: null, is_active: true },
  { id: 8, product_id: 2, price_type: 'retail', price: 4500, currency: 'IRR', min_quantity: 1, max_quantity: 49, is_active: true },
  
  // مداد فابر کاستل
  { id: 9, product_id: 3, price_type: 'wholesale', price: 2800, currency: 'IRR', min_quantity: 144, max_quantity: 575, is_active: true },
  { id: 10, product_id: 3, price_type: 'wholesale', price: 2600, currency: 'IRR', min_quantity: 576, max_quantity: null, is_active: true },
  { id: 11, product_id: 3, price_type: 'retail', price: 3500, currency: 'IRR', min_quantity: 1, max_quantity: 143, is_active: true },
  
  // دفتر
  { id: 12, product_id: 4, price_type: 'wholesale', price: 12000, currency: 'IRR', min_quantity: 20, max_quantity: 99, is_active: true },
  { id: 13, product_id: 4, price_type: 'wholesale', price: 11000, currency: 'IRR', min_quantity: 100, max_quantity: null, is_active: true },
  { id: 14, product_id: 4, price_type: 'retail', price: 15000, currency: 'IRR', min_quantity: 1, max_quantity: 19, is_active: true },
  
  // پاک کن
  { id: 15, product_id: 5, price_type: 'wholesale', price: 8500, currency: 'IRR', min_quantity: 24, max_quantity: 99, is_active: true },
  { id: 16, product_id: 5, price_type: 'wholesale', price: 8000, currency: 'IRR', min_quantity: 100, max_quantity: null, is_active: true },
  { id: 17, product_id: 5, price_type: 'retail', price: 10000, currency: 'IRR', min_quantity: 1, max_quantity: 23, is_active: true },
  
  // خط کش
  { id: 18, product_id: 6, price_type: 'wholesale', price: 5500, currency: 'IRR', min_quantity: 50, max_quantity: 199, is_active: true },
  { id: 19, product_id: 6, price_type: 'wholesale', price: 5000, currency: 'IRR', min_quantity: 200, max_quantity: null, is_active: true },
  { id: 20, product_id: 6, price_type: 'retail', price: 7000, currency: 'IRR', min_quantity: 1, max_quantity: 49, is_active: true },
  
  // ماژیک زبرا
  { id: 21, product_id: 7, price_type: 'wholesale', price: 22000, currency: 'IRR', min_quantity: 12, max_quantity: 59, is_active: true },
  { id: 22, product_id: 7, price_type: 'wholesale', price: 20000, currency: 'IRR', min_quantity: 60, max_quantity: null, is_active: true },
  { id: 23, product_id: 7, price_type: 'retail', price: 25000, currency: 'IRR', min_quantity: 1, max_quantity: 11, is_active: true },
  
  // مداد رنگی
  { id: 24, product_id: 8, price_type: 'wholesale', price: 180000, currency: 'IRR', min_quantity: 6, max_quantity: 19, is_active: true },
  { id: 25, product_id: 8, price_type: 'wholesale', price: 170000, currency: 'IRR', min_quantity: 20, max_quantity: null, is_active: true },
  { id: 26, product_id: 8, price_type: 'retail', price: 220000, currency: 'IRR', min_quantity: 1, max_quantity: 5, is_active: true }
];

const inventory = [
  { id: 1, product_id: 1, quantity: 500, reserved_quantity: 50, available_quantity: 450, warehouse_location: 'A-1-1', last_updated: '2024-08-23T10:00:00Z' },
  { id: 2, product_id: 2, quantity: 2000, reserved_quantity: 100, available_quantity: 1900, warehouse_location: 'A-1-2', last_updated: '2024-08-23T10:00:00Z' },
  { id: 3, product_id: 3, quantity: 1440, reserved_quantity: 144, available_quantity: 1296, warehouse_location: 'B-2-1', last_updated: '2024-08-23T10:00:00Z' },
  { id: 4, product_id: 4, quantity: 300, reserved_quantity: 20, available_quantity: 280, warehouse_location: 'C-1-1', last_updated: '2024-08-23T10:00:00Z' },
  { id: 5, product_id: 5, quantity: 240, reserved_quantity: 24, available_quantity: 216, warehouse_location: 'A-2-1', last_updated: '2024-08-23T10:00:00Z' },
  { id: 6, product_id: 6, quantity: 400, reserved_quantity: 50, available_quantity: 350, warehouse_location: 'B-1-1', last_updated: '2024-08-23T10:00:00Z' },
  { id: 7, product_id: 7, quantity: 120, reserved_quantity: 12, available_quantity: 108, warehouse_location: 'A-3-1', last_updated: '2024-08-23T10:00:00Z' },
  { id: 8, product_id: 8, quantity: 60, reserved_quantity: 6, available_quantity: 54, warehouse_location: 'B-2-2', last_updated: '2024-08-23T10:00:00Z' }
];

let orders = [];
let orderIdCounter = 1;

// Helper Functions
function formatDate(date) {
  return new Date(date).toISOString();
}

function filterByDate(items, updatedSince) {
  if (!updatedSince) return items;
  const sinceDate = new Date(updatedSince);
  return items.filter(item => new Date(item.updated_at) >= sinceDate);
}

function paginate(items, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  return {
    data: items.slice(offset, offset + limit),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: items.length,
      pages: Math.ceil(items.length / limit)
    }
  };
}

// API Routes

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Kara Mock Server is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Categories API
app.get('/api/categories', (req, res) => {
  try {
    const { updated_since, page, limit } = req.query;
    let filteredCategories = filterByDate(categories, updated_since);
    
    if (page || limit) {
      const result = paginate(filteredCategories, page, limit);
      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        data: filteredCategories,
        total: filteredCategories.length,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Brands API
app.get('/api/brands', (req, res) => {
  try {
    const { updated_since, page, limit } = req.query;
    let filteredBrands = filterByDate(brands, updated_since);
    
    if (page || limit) {
      const result = paginate(filteredBrands, page, limit);
      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        data: filteredBrands,
        total: filteredBrands.length,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Products API
app.get('/api/products', (req, res) => {
  try {
    const { updated_since, category_id, brand_id, is_active, is_featured, search, page, limit } = req.query;
    
    let filteredProducts = filterByDate(products, updated_since);
    
    // Apply filters
    if (category_id) {
      filteredProducts = filteredProducts.filter(p => p.category_id == category_id);
    }
    if (brand_id) {
      filteredProducts = filteredProducts.filter(p => p.brand_id == brand_id);
    }
    if (is_active !== undefined) {
      filteredProducts = filteredProducts.filter(p => p.is_active == (is_active === 'true'));
    }
    if (is_featured !== undefined) {
      filteredProducts = filteredProducts.filter(p => p.is_featured == (is_featured === 'true'));
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.name_en.toLowerCase().includes(searchLower) ||
        p.code.toLowerCase().includes(searchLower) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    if (page || limit) {
      const result = paginate(filteredProducts, page, limit);
      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        data: filteredProducts,
        total: filteredProducts.length,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Single Product API
app.get('/api/products/:id', (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
        message: `Product with ID ${productId} not found`
      });
    }
    
    res.json({
      success: true,
      data: product,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Prices API
app.get('/api/prices', (req, res) => {
  try {
    const { updated_since, product_id, price_type, page, limit } = req.query;
    
    let filteredPrices = prices.filter(p => p.is_active);
    
    if (updated_since) {
      // For prices, we'll use a mock updated_at field
      const sinceDate = new Date(updated_since);
      filteredPrices = filteredPrices.filter(p => new Date('2024-08-23T10:00:00Z') >= sinceDate);
    }
    
    if (product_id) {
      filteredPrices = filteredPrices.filter(p => p.product_id == product_id);
    }
    if (price_type) {
      filteredPrices = filteredPrices.filter(p => p.price_type === price_type);
    }
    
    if (page || limit) {
      const result = paginate(filteredPrices, page, limit);
      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        data: filteredPrices,
        total: filteredPrices.length,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Inventory API
app.get('/api/inventory', (req, res) => {
  try {
    const { updated_since, product_id, page, limit } = req.query;
    
    let filteredInventory = inventory;
    
    if (updated_since) {
      const sinceDate = new Date(updated_since);
      filteredInventory = filteredInventory.filter(i => new Date(i.last_updated) >= sinceDate);
    }
    
    if (product_id) {
      filteredInventory = filteredInventory.filter(i => i.product_id == product_id);
    }
    
    if (page || limit) {
      const result = paginate(filteredInventory, page, limit);
      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        data: filteredInventory,
        total: filteredInventory.length,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Orders API
app.post('/api/orders', (req, res) => {
  try {
    const orderData = req.body;
    
    // Validate required fields
    const requiredFields = ['customer_name', 'customer_phone', 'items'];
    for (const field of requiredFields) {
      if (!orderData[field]) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: `Field '${field}' is required`
        });
      }
    }
    
    // Validate items
    if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Order must contain at least one item'
      });
    }
    
    // Check inventory for each item
    for (const item of orderData.items) {
      const inventoryItem = inventory.find(i => i.product_id === item.product_id);
      if (!inventoryItem || inventoryItem.available_quantity < item.quantity) {
        const product = products.find(p => p.id === item.product_id);
        return res.status(400).json({
          success: false,
          error: 'Insufficient inventory',
          message: `Not enough inventory for product: ${product ? product.name : item.product_id}`
        });
      }
    }
    
    // Create order
    const newOrder = {
      id: orderIdCounter++,
      order_number: `ORD-${Date.now()}`,
      customer_name: orderData.customer_name,
      customer_phone: orderData.customer_phone,
      customer_email: orderData.customer_email || null,
      shipping_address: orderData.shipping_address || null,
      notes: orderData.notes || null,
      items: orderData.items,
      subtotal: orderData.subtotal || 0,
      tax_amount: orderData.tax_amount || 0,
      shipping_cost: orderData.shipping_cost || 0,
      total_amount: orderData.total_amount || 0,
      status: 'pending',
      payment_status: 'pending',
      order_type: orderData.order_type || 'b2b',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    orders.push(newOrder);
    
    // Update inventory (reserve quantities)
    for (const item of orderData.items) {
      const inventoryItem = inventory.find(i => i.product_id === item.product_id);
      if (inventoryItem) {
        inventoryItem.reserved_quantity += item.quantity;
        inventoryItem.available_quantity -= item.quantity;
        inventoryItem.last_updated = new Date().toISOString();
      }
    }
    
    res.status(201).json({
      success: true,
      data: newOrder,
      message: 'Order created successfully',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Get Orders API
app.get('/api/orders', (req, res) => {
  try {
    const { status, order_type, customer_phone, page, limit } = req.query;
    
    let filteredOrders = orders;
    
    if (status) {
      filteredOrders = filteredOrders.filter(o => o.status === status);
    }
    if (order_type) {
      filteredOrders = filteredOrders.filter(o => o.order_type === order_type);
    }
    if (customer_phone) {
      filteredOrders = filteredOrders.filter(o => o.customer_phone.includes(customer_phone));
    }
    
    // Sort by creation date (newest first)
    filteredOrders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    if (page || limit) {
      const result = paginate(filteredOrders, page, limit);
      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.json({
        success: true,
        data: filteredOrders,
        total: filteredOrders.length,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Get Single Order API
app.get('/api/orders/:id', (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
        message: `Order with ID ${orderId} not found`
      });
    }
    
    res.json({
      success: true,
      data: order,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Update Order Status API
app.patch('/api/orders/:id/status', (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const { status, payment_status } = req.body;
    
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
        message: `Order with ID ${orderId} not found`
      });
    }
    
    if (status) order.status = status;
    if (payment_status) order.payment_status = payment_status;
    order.updated_at = new Date().toISOString();
    
    res.json({
      success: true,
      data: order,
      message: 'Order status updated successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Sync Status API
app.get('/api/sync/status', (req, res) => {
  res.json({
    success: true,
    data: {
      last_sync: new Date().toISOString(),
      categories_count: categories.length,
      brands_count: brands.length,
      products_count: products.length,
      prices_count: prices.length,
      inventory_count: inventory.length,
      orders_count: orders.length,
      server_status: 'online',
      version: '1.0.0'
    },
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Kara Mock Server is running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`   Health Check: GET /api/health`);
  console.log(`   Categories: GET /api/categories`);
  console.log(`   Brands: GET /api/brands`);
  console.log(`   Products: GET /api/products`);
  console.log(`   Prices: GET /api/prices`);
  console.log(`   Inventory: GET /api/inventory`);
  console.log(`   Orders: POST /api/orders, GET /api/orders`);
  console.log(`   Sync Status: GET /api/sync/status`);
  console.log(`\n💡 Example requests:`);
  console.log(`   curl http://localhost:${PORT}/api/health`);
  console.log(`   curl http://localhost:${PORT}/api/products?category_id=1`);
  console.log(`   curl http://localhost:${PORT}/api/prices?product_id=1`);
});

module.exports = app;

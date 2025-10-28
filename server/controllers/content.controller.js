const db = require('../config/db');

// Public routes (no authentication needed)
exports.getFeaturedItems = async (req, res) => {
  try {
    const [items] = await db.execute(
      'SELECT * FROM food_items WHERE is_featured = true AND is_active = true'
    );
    res.status(200).json({
      success: true,
      data: items
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE is_active = true'
    );
    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.getBanners = async (req, res) => {
  try {
    const [banners] = await db.execute(
      'SELECT * FROM banners WHERE is_active = true'
    );
    res.status(200).json({
      success: true,
      data: banners
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.getFoodItems = async (req, res) => {
  try {
    let query = 'SELECT fi.*, c.name as category_name FROM food_items fi LEFT JOIN categories c ON fi.category_id = c.id';
    let params = [];
    
    // Check if featured filter is requested
    if (req.query.featured === 'true') {
      query += ' WHERE fi.is_featured = true AND fi.is_active = true';
    } else {
      query += ' WHERE fi.is_active = true';
    }
    
    // Add category filter if provided
    if (req.query.category) {
      query += ' AND c.name = ?';
      params.push(req.query.category);
    }
    
    query += ' ORDER BY fi.created_at DESC';
    
    const [items] = await db.execute(query, params);
    res.status(200).json({
      success: true,
      data: items
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.getActiveCategories = async (req, res) => {
  try {
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE is_active = true ORDER BY name'
    );
    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.getActiveBanners = async (req, res) => {
  try {
    const [banners] = await db.execute(
      'SELECT * FROM banners WHERE is_active = true ORDER BY created_at DESC'
    );
    res.status(200).json({
      success: true,
      data: banners
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Admin routes (require authentication)
exports.createItem = async (req, res) => {
  try {
    const { name, description, price, prep_time, image_url, category_id, is_featured } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO food_items (name, description, price, prep_time, image_url, category_id, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, description, price, prep_time, image_url, category_id, is_featured || false]
    );
    
    const [newItem] = await db.execute(
      'SELECT * FROM food_items WHERE id = ?',
      [result.insertId]
    );
    
    res.status(201).json({
      success: true,
      message: 'Item created successfully',
      data: newItem[0]
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, prep_time, image_url, category_id, is_featured, is_active } = req.body;
    
    const [result] = await db.execute(
      'UPDATE food_items SET name = ?, description = ?, price = ?, prep_time = ?, image_url = ?, category_id = ?, is_featured = ?, is_active = ? WHERE id = ?',
      [name, description, price, prep_time, image_url, category_id, is_featured, is_active, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Item updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await db.execute(
      'DELETE FROM food_items WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Category management
exports.createCategory = async (req, res) => {
  try {
    const { name, description, icon_name, image_url } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO categories (name, description, icon_name, image_url) VALUES (?, ?, ?, ?)',
      [name, description, icon_name, image_url]
    );
    
    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Category name already exists'
      });
    }
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, icon_name, image_url, is_active } = req.body;
    
    const [result] = await db.execute(
      'UPDATE categories SET name = ?, description = ?, icon_name = ?, image_url = ?, is_active = ? WHERE id = ?',
      [name, description, icon_name, image_url, is_active, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Category updated successfully'
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Category name already exists'
      });
    }
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Banner management
exports.createBanner = async (req, res) => {
  try {
    const { title, subtitle, image_url, button_text, button_link } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO banners (title, subtitle, image_url, button_text, button_link) VALUES (?, ?, ?, ?, ?)',
      [title, subtitle, image_url, button_text, button_link]
    );
    
    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, image_url, button_text, button_link, is_active } = req.body;
    
    const [result] = await db.execute(
      'UPDATE banners SET title = ?, subtitle = ?, image_url = ?, button_text = ?, button_link = ?, is_active = ? WHERE id = ?',
      [title, subtitle, image_url, button_text, button_link, is_active, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Banner updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};
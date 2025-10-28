import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Badge, 
  Form, 
  InputGroup, 
  Navbar,
  Nav,
  Alert,
  Spinner
} from 'react-bootstrap';
import { Search, StarFill, Clock, Person, Cart3 } from 'react-bootstrap-icons';
import { useCart } from '../context/CartContext';
import './Menu.css';

const Menu = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart, cartItems } = useCart();

  // Format price to ensure it's a number
  const formatPrice = (price) => {
    if (typeof price === 'string') {
      return parseFloat(price);
    }
    return price;
  };

  // Demo data as fallback
  const demoMenuItems = [
    {
      id: 1,
      name: 'Masala Chai',
      description: 'Traditional Indian spiced tea with milk and aromatic spices',
      price: 25.00,
      category_name: 'Beverages',
      prep_time: 5,
      rating: 4.5,
      is_featured: true,
      image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 2,
      name: 'Butter Chicken',
      description: 'Creamy tomato-based chicken curry served with naan',
      price: 180.00,
      category_name: 'Main Course',
      prep_time: 15,
      rating: 4.8,
      is_featured: true,
      image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 3,
      name: 'Vegetable Biryani',
      description: 'Fragrant basmati rice with mixed vegetables and spices',
      price: 120.00,
      category_name: 'Main Course',
      prep_time: 20,
      rating: 4.7,
      is_featured: false,
      image_url: 'https://images.unsplash.com/photo-1563379091339-03246963d96f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 4,
      name: 'Samosa',
      description: 'Crispy pastry filled with spiced potatoes and peas',
      price: 30.00,
      category_name: 'Snacks',
      prep_time: 10,
      rating: 4.3,
      is_featured: true,
      image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 5,
      name: 'Lassi',
      description: 'Refreshing yogurt-based drink, sweet or salty',
      price: 40.00,
      category_name: 'Beverages',
      prep_time: 5,
      rating: 4.6,
      is_featured: false,
      image_url: 'https://images.unsplash.com/photo-1604329760661-e71dc83a6ea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 6,
      name: 'Paneer Tikka',
      description: 'Grilled cottage cheese cubes with spices and yogurt marinade',
      price: 150.00,
      category_name: 'Starters',
      prep_time: 12,
      rating: 4.4,
      is_featured: true,
      image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 7,
      name: 'Chocolate Brownie',
      description: 'Rich chocolate brownie with walnut pieces',
      price: 80.00,
      category_name: 'Desserts',
      prep_time: 10,
      rating: 4.6,
      is_featured: false,
      image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    },
    {
      id: 8,
      name: 'French Fries',
      description: 'Crispy golden fries with seasoning',
      price: 60.00,
      category_name: 'Snacks',
      prep_time: 8,
      rating: 4.2,
      is_featured: false,
      image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    }
  ];

  const demoCategories = [
    { id: 1, name: 'All', item_count: demoMenuItems.length },
    { id: 2, name: 'Beverages', item_count: 2 },
    { id: 3, name: 'Main Course', item_count: 2 },
    { id: 4, name: 'Snacks', item_count: 2 },
    { id: 5, name: 'Starters', item_count: 1 },
    { id: 6, name: 'Desserts', item_count: 1 }
  ];

  // Fetch menu data from API
  const fetchMenuData = async () => {
    try {
      setLoading(true);
      setError('');
      const API_BASE_URL = import.meta.env.VITE_API_URL;

const fetchMenuData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/content/food-items/active`);
    // ... rest of your code
  } catch (error) {
    console.error('Error fetching menu data:', error);
  }
};
      
      const response = await fetch('http://localhost:3000/api/content/food-items/active');
      let menuData = await response.json();
      
      const categoriesResponse = await fetch('http://localhost:3000/api/content/categories/active');
      let categoriesData = await categoriesResponse.json();

      // Handle different response formats
      if (menuData.success && menuData.data) {
        menuData = menuData.data;
      } else if (!Array.isArray(menuData)) {
        throw new Error('Invalid menu items response format');
      }

      if (categoriesData.success && categoriesData.data) {
        categoriesData = categoriesData.data;
      } else if (!Array.isArray(categoriesData)) {
        throw new Error('Invalid categories response format');
      }

      // Process data to ensure correct types
      const processedMenuItems = menuData.map(item => ({
        ...item,
        price: formatPrice(item.price),
        rating: formatPrice(item.rating) || 4.5,
        prep_time: parseInt(item.prep_time) || 10
      }));

      const processedCategories = [
        { id: 0, name: 'All', item_count: processedMenuItems.length },
        ...categoriesData.map(cat => ({
          ...cat,
          item_count: parseInt(cat.item_count) || 0
        }))
      ];

      setMenuItems(processedMenuItems);
      setCategories(processedCategories);
      
    } catch (error) {
      console.error('Error fetching menu data:', error);
      setError('Failed to load data. Using demo data instead.');
      
      // Fallback to demo data
      const processedDemoItems = demoMenuItems.map(item => ({
        ...item,
        price: formatPrice(item.price),
        rating: formatPrice(item.rating),
        prep_time: parseInt(item.prep_time)
      }));
      
      setMenuItems(processedDemoItems);
      setCategories(demoCategories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    const category = params.get('category');
    
    if (search) setSearchQuery(search);
    if (category) setActiveCategory(category);
  }, [location]);

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || activeCategory === 'All' || 
                           item.category_name === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (activeCategory !== 'all') params.set('category', activeCategory);
    navigate(`?${params.toString()}`);
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (category !== 'all') params.set('category', category);
    navigate(`?${params.toString()}`);
  };

  const handleAddToCart = (item) => {
    addToCart({
      _id: item.id,
      name: item.name,
      price: formatPrice(item.price),
      image_url: item.image_url,
      prep_time: item.prep_time,
      description: item.description
    });
    
    alert(`✅ ${item.name} added to cart!`);
  };

  const cartItemsCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  // Show loading spinner
  if (loading) {
    return (
      <div className="menu-page">
        <Container className="d-flex justify-content-center align-items-center min-vh-100">
          <div className="text-center">
            <Spinner animation="border" variant="warning" />
            <p className="mt-3">Loading menu...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="menu-page">
      {/* Navigation Bar */}
      <Navbar bg="white" expand="lg" className="menu-navbar" fixed="top">
        <Container>
          <Navbar.Brand as={Link} to="/" className="brand-logo">
            🍕 CampusCanteen
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="mx-auto">
              <Nav.Link as={Link} to="/" className="nav-link-custom">Home</Nav.Link>
              <Nav.Link as={Link} to="/menu" className="nav-link-custom active">Menu</Nav.Link>
              <Nav.Link as={Link} to="/about" className="nav-link-custom">About</Nav.Link>
              <Nav.Link as={Link} to="/contact" className="nav-link-custom">Contact</Nav.Link>
            </Nav>
            
            <div className="nav-actions">
              <Button as={Link} to="/login" variant="outline-warning" className="auth-btn">
                <Person className="me-1" /> Login
              </Button>
              
              <Button as={Link} to="/register" variant="warning" className="auth-btn">
                Register
              </Button>
              
              <Button as={Link} to="/cart" variant="outline-warning" className="cart-btn">
                <Cart3 />
                {cartItemsCount > 0 && (
                  <span className="cart-badge">{cartItemsCount}</span>
                )}
              </Button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Error Alert */}
      {error && (
        <Container className="mt-5 pt-5">
          <Alert variant="warning" className="text-center">
            {error}
          </Alert>
        </Container>
      )}

      {/* Hero Section */}
      <div className="menu-hero">
        <Container>
          <div className="hero-content">
            <h1>Our Delicious Menu</h1>
            <p>Discover a wide variety of tasty dishes prepared with love</p>
          </div>
        </Container>
      </div>

      {/* Search and Filter Section */}
      <Container className="search-section">
        <Row className="g-3 align-items-center mb-4">
          <Col md={8}>
            <Form onSubmit={handleSearch}>
              <InputGroup>
                <Form.Control
                  type="search"
                  placeholder="Search for biryani, pizza, drinks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                  size="lg"
                />
                <Button 
                  variant="warning" 
                  type="submit" 
                  className="search-btn"
                >
                  <Search size={20} /> Search
                </Button>
              </InputGroup>
            </Form>
          </Col>
          <Col md={4}>
            <Form.Select 
              value={activeCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="category-select"
              size="lg"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>
                  {cat.name} ({cat.item_count})
                </option>
              ))}
            </Form.Select>
          </Col>
        </Row>

        {/* Category Chips */}
        <Row>
          <Col>
            <div className="category-chips">
              {categories.map(cat => (
                <Button
                  key={cat.id}
                  variant={activeCategory === cat.name ? 'warning' : 'outline-warning'}
                  onClick={() => handleCategoryChange(cat.name)}
                  className="category-chip"
                >
                  {cat.name} <span className="count">{cat.item_count}</span>
                </Button>
              ))}
            </div>
          </Col>
        </Row>

        {/* Results Count */}
        <Row className="mt-4">
          <Col>
            <div className="results-count">
              <p>
                Showing <strong>{filteredItems.length}</strong> of <strong>{menuItems.length}</strong> items
                {searchQuery && (
                  <span> for "<strong>{searchQuery}</strong>"</span>
                )}
                {activeCategory !== 'all' && activeCategory !== 'All' && (
                  <span> in <strong>{activeCategory}</strong></span>
                )}
              </p>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Menu Items Grid */}
      <Container className="menu-items-section">
        {filteredItems.length === 0 ? (
          <div className="no-results">
            <div className="no-results-content">
              <Search size={64} className="mb-3" />
              <h3>No items found</h3>
              <p>Try a different search term or category</p>
              <div className="action-buttons">
                <Button 
                  variant="outline-warning" 
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="me-2"
                >
                  Clear Filters
                </Button>
                <Button as={Link} to="/menu" variant="warning">
                  View All Items
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Row>
            {filteredItems.map(item => (
              <Col key={item.id} lg={4} md={6} className="mb-4">
                <Card className="menu-item-card">
                  <div className="card-image">
                    <img src={item.image_url} alt={item.name} />
                    <div className="card-badges">
                      {item.is_featured && (
                        <Badge className="featured-badge">
                          Featured
                        </Badge>
                      )}
                      <Badge className="rating-badge">
                        <StarFill className="me-1" /> {item.rating}
                      </Badge>
                      <Badge className="time-badge">
                        <Clock className="me-1" /> {item.prep_time}min
                      </Badge>
                    </div>
                    <div className="card-overlay">
                      <Button 
                        onClick={() => handleAddToCart(item)}
                        className="quick-add-btn"
                      >
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                  
                  <Card.Body>
                    <Card.Title>{item.name}</Card.Title>
                    <Card.Text>{item.description}</Card.Text>
                    
                    <div className="card-footer">
                      <div className="price">₹{item.price.toFixed(2)}</div>
                      <div className="actions">
                        <Badge bg="light" text="dark" className="category-tag">
                          {item.category_name}
                        </Badge>
                        <Button 
                          variant="warning" 
                          onClick={() => handleAddToCart(item)}
                          className="add-btn"
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default Menu;
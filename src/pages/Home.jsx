import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Badge,
  Navbar,
  Nav,
  Form,
  InputGroup,
  Alert,
  Spinner
} from "react-bootstrap";
import { 
  StarFill, 
  Clock, 
  Fire, 
  CupHot, 
  Basket, 
  ArrowRight,
  Search,
  Person,
  Cart3,
  EggFried
} from "react-bootstrap-icons";
import "./Home.css";
import { useCart } from "../context/CartContext";

const Home = () => {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [popularCategories, setPopularCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();

  const API_BASE_URL = 'http://localhost:3000/api';

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch(e);
    }
  };

  const formatPrice = (price) => {
    if (typeof price === 'string') {
      return parseFloat(price);
    }
    return price;
  };

  const getDefaultImage = (category) => {
    const defaultImages = {
      'Beverages': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      'Main Course': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      'Snacks': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      'Desserts': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      'Starters': 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
      'Soups': 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg'
    };
    return defaultImages[category] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
  };

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      setError("");

      console.log('🔗 Connecting to:', `${API_BASE_URL}/home`);
      
      const response = await fetch(`${API_BASE_URL}/home`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Connected to backend successfully!', data);
        
        setFeaturedItems(data.featuredItems || []);
        setPopularCategories(data.categories || []);
        setError("");
      } else {
        throw new Error(`Server responded with status: ${response.status}`);
      }
      
    } catch (error) {
      console.log('🔄 Using demo data for now...', error.message);
      setError('Using demo data for display. Backend integration in progress.');
      loadDemoData();
    } finally {
      setLoading(false);
    }
  };

  const getDemoCategories = () => [
    { id: 1, name: 'Beverages', item_count: 8, icon_name: 'CupHot', color: '#FF6B6B' },
    { id: 2, name: 'Main Course', item_count: 12, icon_name: 'Fire', color: '#4ECDC4' },
    { id: 3, name: 'Snacks', item_count: 6, icon_name: 'Basket', color: '#45B7D1' },
    { id: 4, name: 'Desserts', item_count: 4, icon_name: 'StarFill', color: '#FFBE0B' },
    { id: 5, name: 'Soups', item_count: 3, icon_name: 'CupHot', color: '#96CEB4' }
  ];

  const loadDemoData = () => {
    const demoCategories = getDemoCategories();
    
    const demoFeaturedItems = [
      {
        id: 1,
        name: 'Masala Chai',
        description: 'Traditional Indian spiced tea with milk and aromatic spices',
        price: 25.00,
        prep_time: 5,
        rating: 4.5,
        image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        category_name: 'Beverages',
        is_featured: true
      },
      {
        id: 2,
        name: 'Butter Chicken',
        description: 'Creamy tomato-based chicken curry served with butter naan',
        price: 180.00,
        prep_time: 15,
        rating: 4.8,
        image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        category_name: 'Main Course',
        is_featured: true
      },
      {
        id: 3,
        name: 'Traditional Rasam',
        description: 'Authentic South Indian rasam with tamarind and spices',
        price: 60.00,
        prep_time: 10,
        rating: 4.6,
        image_url: 'https://images.pexels.com/photos-12737656/pexels-photo-12737656.jpeg',
        category_name: 'Soups',
        is_featured: true
      },
      {
        id: 4,
        name: 'Chocolate Brownie',
        description: 'Rich chocolate brownie with walnut pieces',
        price: 80.00,
        prep_time: 10,
        rating: 4.6,
        image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        category_name: 'Desserts',
        is_featured: false
      }
    ];

    setPopularCategories(demoCategories);
    setFeaturedItems(demoFeaturedItems);
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  const handleAddToCart = (item) => {
    addToCart({
      _id: item.id.toString(),
      name: item.name,
      price: formatPrice(item.price),
      image_url: item.image_url,
      prep_time: item.prep_time,
      quantity: 1
    });
    
    console.log(`✅ ${item.name} added to cart!`);
  };

  const getIconComponent = (iconName) => {
    const icons = {
      Fire: Fire,
      CupHot: CupHot,
      Basket: Basket,
      StarFill: StarFill,
      EggFried: EggFried
    };
    return icons[iconName] || Fire;
  };

  const cartItemsCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  if (loading) {
    return (
      <div className="home-page">
        <Container className="d-flex justify-content-center align-items-center min-vh-100">
          <div className="text-center">
            <Spinner animation="border" variant="warning" />
            <p className="mt-3">Loading delicious food...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Navigation Bar */}
      <Navbar bg="white" expand="lg" className="home-navbar" fixed="top">
        <Container>
          <Navbar.Brand as={Link} to="/" className="brand-logo">
            🍕 CampusCanteen
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="mx-auto">
              <Nav.Link as={Link} to="/" className="nav-link-custom active">Home</Nav.Link>
              <Nav.Link as={Link} to="/menu" className="nav-link-custom">Menu</Nav.Link>
              <Nav.Link as={Link} to="/about" className="nav-link-custom">About</Nav.Link>
              <Nav.Link as={Link} to="/contact" className="nav-link-custom">Contact</Nav.Link>
            </Nav>
            
            <div className="nav-actions">
              {/* Search form with proper functionality */}
              <Form onSubmit={handleSearch} className="search-box">
                <InputGroup>
                  <Form.Control
                    placeholder="Search food..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="search-input"
                  />
                  <Button type="submit" variant="outline-warning">
                    <Search />
                  </Button>
                </InputGroup>
              </Form>
              
              <Button as={Link} to="/login" variant="outline-warning" className="auth-btn">
                <Person className="me-1" /> Login
              </Button>
              
              <Button as={Link} to="/register" variant="warning" className="auth-btn">
                Register
              </Button>

              {/* ✅ CORRECTED: Changed to /admin/login */}
              <Button as={Link} to="/admin/login" variant="dark" className="auth-btn">
                👑 Admin
              </Button>
              
              <Button as={Link} to="/cart" variant="outline-warning" className="cart-btn position-relative">
                <Cart3 />
                {cartItemsCount > 0 && (
                  <Badge bg="danger" className="position-absolute top-0 start-100 translate-middle">
                    {cartItemsCount}
                  </Badge>
                )}
              </Button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Error Alert */}
      {error && (
        <Container className="mt-5 pt-5">
          <Alert variant="info" className="text-center">
            {error}
          </Alert>
        </Container>
      )}

      {/* Hero Banner */}
      <section className="hero-section" style={{ marginTop: '76px' }}>
        <div className="hero-content">
          <Container>
            <Row className="align-items-center min-vh-100">
              <Col lg={6}>
                <div className="hero-text">
                  <h1 className="hero-title">
                    Delicious Food 
                    <span className="highlight"> Delivered Daily</span>
                  </h1>
                  <p className="hero-subtitle">
                    Fresh, tasty meals prepared with love. Order from our campus canteen 
                    and enjoy the best food experience right at your doorstep.
                  </p>
                  <div className="hero-buttons">
                    <Button as={Link} to="/menu" className="btn-primary-custom">
                      Order Now <ArrowRight className="ms-2" />
                    </Button>
                    <Button as={Link} to="/menu" variant="outline-light" className="ms-3">
                      View Menu
                    </Button>
                  </div>
                  <div className="hero-stats">
                    <div className="stat">
                      <strong>500+</strong>
                      <span>Happy Students</span>
                    </div>
                    <div className="stat">
                      <strong>50+</strong>
                      <span>Menu Items</span>
                    </div>
                    <div className="stat">
                      <strong>15min</strong>
                      <span>Avg Delivery</span>
                    </div>
                  </div>
                </div>
              </Col>
              <Col lg={6}>
                <div className="hero-image">
                  <img 
                    src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                    alt="Delicious Food" 
                    className="img-fluid rounded"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                </div>
              </Col>
            </Row>
          </Container>
        </div>
      </section>

      {/* Featured Items */}
      <section className="featured-section py-5">
        <Container>
          <div className="section-header text-center mb-5">
            <h2>Today's Specials</h2>
            <p className="text-muted">Handpicked favorites just for you</p>
          </div>
          
          {featuredItems.length === 0 ? (
            <div className="text-center py-5">
              <p>No featured items available at the moment.</p>
            </div>
          ) : (
            <Row>
              {featuredItems.map((item) => (
                <Col key={item.id} lg={3} md={6} className="mb-4">
                  <Card className="food-card">
                    <div className="card-image">
                      <img 
                        src={item.image_url} 
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = getDefaultImage(item.category_name);
                          e.target.alt = `${item.name} - Image not available`;
                        }}
                      />
                      <div className="card-badges">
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
                        <Button 
                          onClick={() => handleAddToCart(item)}
                          className="add-to-cart-btn"
                          size="sm"
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* Categories */}
      <section className="categories-section py-5">
        <Container>
          <div className="section-header text-center mb-5">
            <h2>Popular Categories</h2>
            <p className="text-muted">Explore our delicious offerings</p>
          </div>
          
          {popularCategories.length === 0 ? (
            <div className="text-center py-5">
              <p>No categories available at the moment.</p>
            </div>
          ) : (
            <Row>
              {popularCategories.map((category) => {
                const IconComponent = getIconComponent(category.icon_name);
                return (
                  <Col key={category.id} lg={3} md={6} className="mb-4">
                    <Card 
                      as={Link} 
                      to={`/menu?category=${encodeURIComponent(category.name)}`}
                      className="category-card text-decoration-none"
                    >
                      <Card.Body className="text-center">
                        <div 
                          className="category-icon"
                          style={{ backgroundColor: `${category.color || '#FF6B6B'}20` }}
                        >
                          <IconComponent style={{ color: category.color || '#FF6B6B' }} />
                        </div>
                        <Card.Title className="mt-3">{category.name}</Card.Title>
                        <Card.Text className="text-muted">{category.item_count} items</Card.Text>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          )}
        </Container>
      </section>

      {/* CTA Section */}
      <section className="cta-section py-5 bg-warning">
        <Container>
          <div className="cta-content text-center text-white">
            <h2>Ready to satisfy your hunger?</h2>
            <p>Join thousands of students who enjoy our delicious meals every day</p>
            <div className="cta-buttons">
              <Button as={Link} to="/menu" className="btn-primary-custom">
                Order Now
              </Button>
              <Button as={Link} to="/register" variant="outline-light" className="ms-3">
                Create Account
              </Button>
              {/* ✅ CORRECTED: Changed to /admin/login */}
              <Button as={Link} to="/admin/login" variant="dark" className="ms-3">
                👑 Admin Login
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="home-footer bg-dark text-light py-5">
        <Container>
          <Row>
            <Col lg={3} className="mb-4">
              <h5>🍕 CampusCanteen</h5>
              <p>Your favorite campus food destination serving delicious meals with love and care.</p>
            </Col>
            <Col lg={2} md={6} className="mb-4">
              <h6>Quick Links</h6>
              <ul className="list-unstyled">
                <li><Link to="/menu" className="text-light text-decoration-none">Menu</Link></li>
                <li><Link to="/about" className="text-light text-decoration-none">About Us</Link></li>
                <li><Link to="/contact" className="text-light text-decoration-none">Contact</Link></li>
              </ul>
            </Col>
            <Col lg={2} md={6} className="mb-4">
              <h6>Support</h6>
              <ul className="list-unstyled">
                <li><Link to="/help" className="text-light text-decoration-none">Help Center</Link></li>
                <li><Link to="/faq" className="text-light text-decoration-none">FAQ</Link></li>
                <li><Link to="/contact" className="text-light text-decoration-none">Feedback</Link></li>
              </ul>
            </Col>
            <Col lg={2} md={6} className="mb-4">
              <h6>Admin</h6>
              <ul className="list-unstyled">
                {/* ✅ CORRECTED: Changed to /admin/login */}
                <li><Link to="/admin/login" className="text-light text-decoration-none">Admin Login</Link></li>
              </ul>
            </Col>
            <Col lg={3} className="mb-4">
              <h6>Contact Info</h6>
              <p>📍 Campus Food Court</p>
              <p>📞 +91 9876543210</p>
              <p>✉️ hello@campuscanteen.com</p>
            </Col>
          </Row>
          <div className="footer-bottom text-center pt-4 border-top border-secondary">
            <p>&copy; 2024 CampusCanteen. All rights reserved.</p>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default Home;
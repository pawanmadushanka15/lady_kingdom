import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiTwitter, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import '../styles/footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-section footer-brand">
                    <Link to="/" className="footer-logo">
                        <img src="/logo.png" alt="Lady Kingdom" className="footer-logo-img" />
                        <span className="logo-text">Lady Kingdom</span>
                    </Link>
                    <p className="footer-desc">
                        Sri Lanka's premier destination for quality textiles and fashion.
                        Crafting elegance since 2020.
                    </p>
                    <div className="footer-socials">
                        <a href="#" aria-label="Instagram"><FiInstagram /></a>
                        <a href="#" aria-label="Facebook"><FiFacebook /></a>
                        <a href="#" aria-label="Twitter"><FiTwitter /></a>
                    </div>
                </div>

                <div className="footer-section">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><Link to="/products">All Products</Link></li>
                        <li><Link to="/products?category=mens-wear">Men's Wear</Link></li>
                        <li><Link to="/products?category=womens-wear">Women's Wear</Link></li>
                        <li><Link to="/products?category=sarees-traditional">Sarees</Link></li>
                        <li><Link to="/products?category=kids-collection">Kids</Link></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Customer Service</h4>
                    <ul>
                        <li><a href="#">Shipping Info</a></li>
                        <li><a href="#">Returns & Exchanges</a></li>
                        <li><a href="#">Size Guide</a></li>
                        <li><a href="#">FAQs</a></li>
                        <li><Link to="/admin/login">Admin Portal</Link></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Contact Us</h4>
                    <ul className="footer-contact">
                        <li><FiMapPin /> <span>45 Textile Lane, Colombo 07, Sri Lanka</span></li>
                        <li><FiPhone /> <span>+94 11 234 5678</span></li>
                        <li><FiMail /> <span>hello@dnfactory.lk</span></li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; 2024 Lady Kingdom. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;

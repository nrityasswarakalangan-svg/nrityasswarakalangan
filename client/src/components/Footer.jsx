import React from 'react'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h4>Nrityasswara Kalangan Schl. of Daance</h4>
          <p>Traditional roots • Modern rigour • Art with heart</p>
        </div>
        <div>
          <h4>Contact Us</h4>
          <ul>
            <li>Phone: <a href="tel:+919695550759">+91 96955 50759</a></li>
            <li>Email: <a href="mailto:info@nrityasswara.com">info@nrityasswara.com</a></li>
          </ul>
        </div>
        <div>
          <h4>Follow</h4>
          <p className="socials">
            <a href="https://www.instagram.com/nrityasswara_kalangan/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
            <a href="https://youtube.com/@nrityasswara_kalangan6800?si=9MjiR_19VfLjOszi" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><i className="fab fa-youtube"></i></a>
            <a href="https://www.facebook.com/share/19xscQ7Yeh/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
          </p>
        </div>
      </div>
      <div className="copyright">© {new Date().getFullYear()} Nrityasswara Kalangan Schl. of Daance. All rights reserved.</div>
    </footer>
  )
}

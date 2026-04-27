import React from 'react';
import './index.css';
import { FaFacebookSquare, FaInstagramSquare, FaLinkedin, FaPhoneAlt, FaEnvelope  } from "react-icons/fa";

const TopHeader = () => {
    return (
        <div id="topbar" className="d-flex align-items-center fixed-top">
            <div className="container d-flex justify-content-between">
                <div className="contact-info d-flex align-items-center">
							<div className="top-header__item">
								<FaPhoneAlt className="top-header__icon" />
								<a href="tel:+916201197822">+91 62011 97822</a>
							</div>
							<div className="top-header__item">
								<FaEnvelope className="top-header__icon" />
								<a href="mailto:fardinalam306@gmail.com">fardinalam306@gmail.com</a>
							</div>
                </div>
                <div className="d-none d-lg-flex social-links align-items-center">
                    <a href="#linkedin" className="linkedin"><FaLinkedin /></a>
                    <a href="#facebook" className="facebook"><FaFacebookSquare /></a>
                    <a href="#instagram" className="instagram"><FaInstagramSquare /></a>
                </div>
            </div>
        </div>
    );
};
export default TopHeader;

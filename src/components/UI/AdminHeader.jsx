import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { loggedOut } from '../../service/auth.service';
import { message } from 'antd';
import logo from '../../images/logo.png';
import userImg from '../../images/avatar.jpg';
import './AdminHeader.css';
import { Link } from 'react-router-dom';

const AdminHeader = () => {
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleLogout = () => {
        loggedOut();
        message.success('Successfully logged out');
        navigate('/login');
    };

    return (
        <div className="header">
            <div className="header-left">
                <Link to="/" className="logo">
                    <img src={logo} alt="Logo" />
                </Link>
            </div>

            <a id="toggle_btn" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                <i className="fe fe-text-align-left"></i>
            </a>

            <div className="top-nav-search">
                <form>
                    <input type="text" className="form-control" placeholder="Search here" />
                    <button className="btn" type="submit"><i className="fa fa-search"></i></button>
                </form>
            </div>

            <a className="mobile_btn" id="mobile_btn">
                <i className="fa fa-bars"></i>
            </a>
            <ul className="nav user-menu">
                <li className={`nav-item dropdown has-arrow ${isDropdownOpen ? 'show' : ''}`}>
                    <a href="#" className="dropdown-toggle nav-link" onClick={(e) => { e.preventDefault(); setIsDropdownOpen(!isDropdownOpen); }}>
                        <span className="user-img"><img className="rounded-circle" src={userImg} width="31" alt="Admin" /></span>
                    </a>
                    <div className={`dropdown-menu ${isDropdownOpen ? 'show' : ''}`} style={{ right: 0, left: 'auto' }}>
                        <div className="user-header">
                            <div className="avatar avatar-sm">
                                <img src={userImg} alt="" className="avatar-img rounded-circle" />
                            </div>
                            <div className="user-text">
                                <h6>MediConnect Admin</h6>
                                <p className="text-muted mb-0">Administrator</p>
                            </div>
                        </div>
                        <Link className="dropdown-item" to="/admin/profile">My Profile</Link>
                        <button className="dropdown-item w-100 text-left border-0 bg-transparent" onClick={handleLogout}>Logout</button>
                    </div>
                </li>
            </ul>
        </div>
    )
}

export default AdminHeader
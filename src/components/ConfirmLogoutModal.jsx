import React, { useEffect } from "react";
import "./ConfirmLogoutModal.css";

const ConfirmLogoutModal = ({ show, onConfirm, onCancel, roleColor }) => {
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>Confirm Logout</h3>
        <p>Are you sure you want to log out?</p>
        <div className="modal-actions">
          <button className="botn can" onClick={onCancel}>Cancel</button>
          <button className="botn confirm" onClick={onConfirm}>Logout</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmLogoutModal;

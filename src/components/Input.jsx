import React from 'react';

const Input = ({ label, className = '', ...props }) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <input className={`input-field ${className}`} {...props} />
    </div>
  );
};

export default Input;

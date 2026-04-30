import React from 'react';
import { motion } from 'framer-motion';

const AnimatedCard = ({ children, className = '', delay = 0, style = {} }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ 
        scale: 1.02, 
        boxShadow: "0 0 0 1px rgba(41,183,255,0.28), 0 16px 28px rgba(0,0,0,0.32), 0 0 26px rgba(41,183,255,0.18)",
        y: -4
      }}
      className={className}
      style={{ ...style, cursor: 'pointer', transition: 'none' }} // framer-motion handles transition
    >
      {children}
    </motion.div>
  );
};

export default AnimatedCard;

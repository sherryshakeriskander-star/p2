import React from 'react';
import { motion } from 'framer-motion';

const AnimatedTableRow = ({ children, index = 0, className = '' }) => {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ backgroundColor: "rgba(99, 102, 241, 0.05)" }}
      className={className}
    >
      {children}
    </motion.tr>
  );
};

export default AnimatedTableRow;

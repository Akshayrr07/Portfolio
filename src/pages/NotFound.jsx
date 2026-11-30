import { motion } from 'framer-motion';
import Button from '../components/common/Button';
import { fadeInUp } from '../animations/variants.jsx';

const NotFound = () => {
  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="container mx-auto flex min-h-screen flex-col items-center justify-center px-4 py-32 text-center"
      aria-labelledby="not-found-title"
    >
      <p className="font-mono text-meta tracking-[0.2em] text-accent-text">404</p>
      <h1
        id="not-found-title"
        className="mt-4 font-sans font-bold text-display tracking-tight text-text"
      >
        Page not found
      </h1>
      <p className="mt-5 max-w-md text-body text-muted">
        The page you are looking for does not exist or may have moved.
      </p>
      <Button variant="primary" to="/" className="mt-8">
        Back to home
      </Button>
    </motion.section>
  );
};

export default NotFound;

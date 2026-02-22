import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
    <h1 className="text-8xl font-bold text-primary-200 mb-4">404</h1>
    <p className="text-xl text-gray-600 mb-6">Page not found</p>
    <Link to="/" className="btn-primary">Go Home</Link>
  </div>
);

export default NotFound;

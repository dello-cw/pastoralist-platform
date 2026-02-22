import { PackageOpen } from 'lucide-react';

const EmptyState = ({ icon: Icon = PackageOpen, title = 'Nothing here', message = '', action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <Icon className="w-16 h-16 text-gray-300 mb-4" />
    <h3 className="text-lg font-semibold text-gray-600 mb-1">{title}</h3>
    {message && <p className="text-gray-400 mb-4 max-w-md">{message}</p>}
    {action}
  </div>
);

export default EmptyState;

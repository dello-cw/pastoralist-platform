const StatusBadge = ({ status, map }) => {
  const config = map?.[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
  return <span className={`badge ${config.color}`}>{config.label}</span>;
};

export default StatusBadge;

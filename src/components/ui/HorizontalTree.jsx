import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Plus, Edit, Trash2, Building2, Users, CheckSquare, Eye } from 'lucide-react';
import { clsx } from 'clsx';

const TreeNode = ({
  node,
  level = 0,
  isExpanded,
  onToggle,
  onAdd,
  onEdit,
  onDelete,
  onView,
  onDuplicate,
  children = []
}) => {

  const getNodeIcon = () => {
    return <Building2 size={16} className="text-blue-600" strokeWidth={1.5} />;
  };

  const getNodeColor = (type) => {
    switch (type) {
      case 'container':
        return 'bg-gradient-to-br from-green-100 to-green-200 text-green-800 border-green-300 shadow-lg';
      case 'node':
        return 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-800 border-blue-300 shadow-lg';
      case 'task':
        return 'bg-gradient-to-br from-orange-100 to-orange-200 text-orange-800 border-orange-300 shadow-lg';
      default:
        return 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-800 border-gray-300 shadow-lg';
    }
  };

  const hasChildren = children && children.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Node Card */}
      <div 
        className={`tree-card ${hasChildren ? 'has-children' : ''}`}
      >
        {/* Card Header - Always Visible */}
        <div className="tree-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="tree-card-icon">
              {getNodeIcon()}
            </div>
            <div style={{ flex: 1 }}>
              <h3 className="tree-card-title" title={node.name || node.role || node.title}>
                {node.name || node.role || node.title}
                {hasChildren && !isExpanded && (
                  <span className="tree-children-indicator" title={`${node.children.length} items`}>
                    ({node.children.length})
                  </span>
                )}
              </h3>
              {/* Only show description when expanded */}
              {isExpanded && node.description && (
                <p className="tree-card-type">
                  {node.description}
                </p>
              )}
            </div>
            {hasChildren && (
              <button
                onClick={() => onToggle(node.id)}
                className="tree-expand-icon-btn"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <ChevronDown size={16} strokeWidth={1.5} /> : <ChevronRight size={16} strokeWidth={1.5} />}
              </button>
            )}
          </div>
        </div>

        {/* Expandable Details - Only shown when expanded */}
        {isExpanded && (
          <div className="tree-card-details">
            {/* Card Content */}
            {node.description && (
              <div className="tree-card-content">
                <p className="tree-card-description line-clamp-2" title={node.description}>
                  {node.description}
                </p>
              </div>
            )}

            {/* Container Stats */}
            <div className="tree-card-stats">
              <div className="tree-stat-card offices">
                <div className="tree-stat-icon offices">
                  <Building2 size={14} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="tree-stat-label">Sub</p>
                  <p className="tree-stat-value">{node.children?.length || 0}</p>
                </div>
              </div>
              <div className="tree-stat-card roles">
                <div className="tree-stat-icon roles">
                  <Users size={14} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="tree-stat-label">Roles</p>
                  <p className="tree-stat-value">{node.nodeCount || 0}</p>
                </div>
              </div>
            </div>

            {/* Action Buttons - Icon Only */}
            <div className="tree-card-actions">
              <div className="tree-action-buttons">
                <button
                  onClick={() => onAdd(node.id, 'container')}
                  className="tree-action-icon-btn add"
                  title="Add child office"
                >
                  <Plus size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => onEdit(node)}
                  className="tree-action-icon-btn edit"
                  title="Edit"
                >
                  <Edit size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => onView && onView(node)}
                  className="tree-action-icon-btn view"
                  title="View details"
                >
                  <Eye size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => onDelete(node)}
                  className="tree-action-icon-btn delete"
                  title="Delete"
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="tree-relationship-line" style={{ marginTop: '24px' }}>
          {/* Connection Line */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{ width: '4px', height: '24px', backgroundColor: '#10b981', borderRadius: '2px', boxShadow: '0 0 8px rgba(16, 185, 129, 0.3)' }}></div>
          </div>
          
          {/* Children Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '16px' 
          }}>
            {children.map((child, index) => (
              <TreeNode
                key={child.id}
                node={child}
                level={level + 1}
                isExpanded={isExpanded}
                onToggle={onToggle}
                onAdd={onAdd}
                onEdit={onEdit}
                onDelete={onDelete}
                onView={onView}
                onDuplicate={onDuplicate}
                children={child.children || []}
                nodeType={child.type || 'node'}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const HorizontalTree = ({ 
  data = [], 
  onAdd, 
  onEdit, 
  onDelete,
  onView,
  onDuplicate,
  expandedNodes = new Set(),
  onToggle,
  className = '' 
}) => {
  const [treeData, setTreeData] = useState([]);

  // Use the already-built tree structure from treeService
  useEffect(() => {
    setTreeData(data);
  }, [data]);

  const handleToggle = (nodeId) => {
    if (onToggle) {
      const newSet = new Set(expandedNodes);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      onToggle(newSet);
    }
  };

  const handleAdd = (parentId, nodeType) => {
    if (onAdd) {
      onAdd(parentId, nodeType);
    }
  };

  const handleEdit = (node) => {
    if (onEdit) {
      onEdit(node);
    }
  };

  const handleDelete = (node) => {
    if (onDelete) {
      onDelete(node);
    }
  };

  const handleView = (node) => {
    if (onView) {
      onView(node);
    }
  };

  const handleDuplicate = (node) => {
    if (onDuplicate) {
      onDuplicate(node);
    }
  };

  return (
    <div className={clsx('horizontal-tree-container', className)}>
      <div className="flex flex-col items-start gap-4">
        {treeData.map((node) => (
                <TreeNode
                  key={node.id}
                  node={node}
                  level={0}
                  isExpanded={expandedNodes.has(node.id)}
                  onToggle={handleToggle}
                  onAdd={handleAdd}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onView={handleView}
                  onDuplicate={handleDuplicate}
                  children={node.children || []}
                />
        ))}
      </div>
    </div>
  );
};

export default HorizontalTree;

import { containerService, nodeService, taskService } from './api';

class TreeService {
  // Fetch all data and build tree structure
  async getTreeData() {
    try {
      const [containers, nodes, tasks] = await Promise.all([
        containerService.getAll(),
        nodeService.getAll(),
        taskService.getAll()
      ]);

      // Build the tree structure
      const treeData = this.buildTreeStructure(containers, nodes, tasks);
      return treeData;
    } catch (error) {
      console.error('Error fetching tree data:', error);
      throw error;
    }
  }

  // Build hierarchical tree structure - containers only
  buildTreeStructure(containers, nodes, tasks) {
    // Create a map for quick lookup
    const containerMap = new Map();

    // Process containers (offices/teams) with node counts only
    containers.forEach(container => {
      containerMap.set(container.id, {
        ...container,
        type: 'container',
        children: [],
        nodeCount: 0
      });
    });

    // Count nodes for each container
    nodes.forEach(node => {
      const container = containerMap.get(node.container);
      if (container) {
        container.nodeCount++;
      }
    });

    // Build the tree structure - containers only
    const rootContainers = [];
    
    // Find root containers (no parent_office)
    containers.forEach(container => {
      if (!container.parent_office) {
        rootContainers.push(containerMap.get(container.id));
      }
    });

    // Add child containers only
    containers.forEach(container => {
      if (container.parent_office) {
        const parent = containerMap.get(container.parent_office);
        if (parent) {
          parent.children.push(containerMap.get(container.id));
        }
      }
    });

    return rootContainers;
  }

  // Get tree statistics - containers only
  getTreeStats(treeData) {
    let containerCount = 0;
    let totalNodes = 0;

    const countContainers = (containers) => {
      containers.forEach(container => {
        containerCount++;
        totalNodes += container.nodeCount || 0;

        if (container.children && container.children.length > 0) {
          countContainers(container.children);
        }
      });
    };

    countContainers(treeData);

    return {
      containers: containerCount,
      nodes: totalNodes,
      total: containerCount
    };
  }

  // Expand all nodes
  expandAll(treeData) {
    const expandedNodes = new Set();
    
    const collectNodeIds = (nodes) => {
      nodes.forEach(node => {
        if (node.children && node.children.length > 0) {
          expandedNodes.add(node.id);
          collectNodeIds(node.children);
        }
      });
    };

    collectNodeIds(treeData);
    return expandedNodes;
  }

  // Collapse all nodes
  collapseAll() {
    return new Set();
  }
}

export default new TreeService();

import { FC, useCallback, useEffect, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { Activity, AlertTriangle, Shield, User, Loader } from 'lucide-react';

interface NetworkNode {
  id: string;
  label: string;
  category: string;
  riskLevel: string;
  botScore: number;
  tradeCount: number;
  isCenter: boolean;
  color: string;
  size: number;
}

interface NetworkEdge {
  source: string;
  target: string;
  tradeCount: number;
  strength: string;
  totalVolume: number;
}

interface NetworkStats {
  totalNodes: number;
  totalEdges: number;
  badBotCount: number;
  goodBotCount: number;
  humanCount: number;
  suspiciousCount: number;
  riskScore: number;
}

interface NetworkData {
  centerWallet: string;
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  stats: NetworkStats;
}

interface WalletNetworkGraphProps {
  walletAddress: string;
}

const WalletNetworkGraph: FC<WalletNetworkGraphProps> = ({ walletAddress }) => {
  const [networkData, setNetworkData] = useState<NetworkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
  const graphRef = useRef<any>();

  useEffect(() => {
    fetchNetworkData();
  }, [walletAddress]);

  const fetchNetworkData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/user/${walletAddress}/network`);
      
      if (response.ok) {
        const data = await response.json();
        setNetworkData(data);
      } else {
        setError('Failed to load network data');
      }
    } catch (err) {
      console.error('Error fetching network:', err);
      setError('Error connecting to backend');
    } finally {
      setLoading(false);
    }
  };

  const handleNodeHover = useCallback((node: any) => {
    setHoveredNode(node || null);
  }, []);

  const handleNodeClick = useCallback((node: any) => {
    if (node && graphRef.current) {
      // Center camera on clicked node
      graphRef.current.centerAt(node.x, node.y, 1000);
      graphRef.current.zoom(2, 1000);
    }
  }, []);

  // Custom node canvas painting
  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const label = node.label;
    const fontSize = 12 / globalScale;
    const nodeSize = node.size || 5;
    
    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeSize, 0, 2 * Math.PI, false);
    ctx.fillStyle = node.color || '#808080';
    ctx.fill();
    
    // Draw white border for center node
    if (node.isCenter) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / globalScale;
      ctx.stroke();
    }
    
    // Draw label
    ctx.font = `${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, node.x, node.y + nodeSize + 10 / globalScale);
  }, []);

  // Custom link canvas painting
  const paintLink = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const start = link.source;
    const end = link.target;
    
    // Line thickness based on strength
    const lineWidth = link.strength === 'strong' ? 2 : link.strength === 'medium' ? 1.5 : 1;
    
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = lineWidth / globalScale;
    ctx.stroke();
  }, []);

  if (loading) {
    return (
      <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-8">
        <div className="flex flex-col items-center justify-center py-12">
          <Loader className="w-12 h-12 text-white/50 animate-spin mb-4" />
          <p className="text-white/50">Building trading network...</p>
          <p className="text-white/30 text-sm mt-2">Analyzing trading partners</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-8">
        <div className="flex flex-col items-center justify-center py-12">
          <AlertTriangle className="w-12 h-12 text-red-400 mb-4" />
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!networkData || networkData.nodes.length === 0) {
    return (
      <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-8">
        <div className="flex flex-col items-center justify-center py-12">
          <Activity className="w-12 h-12 text-white/50 mb-4" />
          <p className="text-white/50">No trading network found</p>
          <p className="text-white/30 text-sm mt-2">This wallet has no recorded trades with counterparties</p>
        </div>
      </div>
    );
  }

  const graphData = {
    nodes: networkData.nodes,
    links: networkData.edges.map(edge => ({
      ...edge,
      source: edge.source,
      target: edge.target,
    })),
  };

  return (
    <div className="space-y-6">
      {/* Network Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-white/60" />
            <p className="text-white/50 text-sm">Total Wallets</p>
          </div>
          <p className="text-2xl font-bold text-white">{networkData.stats.totalNodes}</p>
        </div>

        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-green-400" />
            <p className="text-green-400/70 text-sm">Good Bots</p>
          </div>
          <p className="text-2xl font-bold text-green-400">{networkData.stats.goodBotCount}</p>
        </div>

        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <p className="text-red-400/70 text-sm">Bad Bots</p>
          </div>
          <p className="text-2xl font-bold text-red-400">{networkData.stats.badBotCount}</p>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-5 h-5 text-blue-400" />
            <p className="text-blue-400/70 text-sm">Humans</p>
          </div>
          <p className="text-2xl font-bold text-blue-400">{networkData.stats.humanCount}</p>
        </div>
      </div>

      {/* Risk Score Badge */}
      {networkData.stats.riskScore > 0 && (
        <div className={`${
          networkData.stats.riskScore > 50 
            ? 'bg-red-500/10 border-red-500/30' 
            : 'bg-yellow-500/10 border-yellow-500/30'
        } border rounded-lg p-4`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/50 mb-1">Network Risk Score</p>
              <p className="text-2xl font-bold text-white">{networkData.stats.riskScore.toFixed(1)}%</p>
            </div>
            <AlertTriangle className={`w-8 h-8 ${
              networkData.stats.riskScore > 50 ? 'text-red-400' : 'text-yellow-400'
            }`} />
          </div>
          <p className="text-white/40 text-sm mt-2">
            Based on connections to {networkData.stats.badBotCount} bad actors and {networkData.stats.suspiciousCount} suspicious wallets
          </p>
        </div>
      )}

      {/* Graph Visualization */}
      <div className="bg-black border border-white/10 rounded-xl overflow-hidden relative" style={{ height: '600px' }}>
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          nodeLabel="label"
          nodeAutoColorBy="category"
          nodeCanvasObject={paintNode}
          linkCanvasObject={paintLink}
          onNodeHover={handleNodeHover}
          onNodeClick={handleNodeClick}
          backgroundColor="#000000"
          linkDirectionalParticles={2}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleSpeed={0.005}
          d3VelocityDecay={0.3}
          cooldownTicks={100}
          enableNodeDrag={true}
          enableZoomInteraction={true}
          enablePanInteraction={true}
          minZoom={0.1}
          maxZoom={8}
        />

        {/* Hover Tooltip */}
        {hoveredNode && (
          <div className="absolute top-4 left-4 bg-black/90 border border-white/20 rounded-lg p-4 max-w-xs">
            <div className="flex items-center gap-3 mb-3">
              {hoveredNode.category === 'BAD_BOT' ? (
                <AlertTriangle className="w-6 h-6 text-red-400" />
              ) : hoveredNode.category === 'GOOD_BOT' ? (
                <Shield className="w-6 h-6 text-green-400" />
              ) : hoveredNode.category === 'HUMAN' ? (
                <User className="w-6 h-6 text-blue-400" />
              ) : (
                <Activity className="w-6 h-6 text-white/60" />
              )}
              <div>
                <p className="text-white font-mono text-sm">{hoveredNode.id}</p>
                <p className={`text-xs font-semibold ${
                  hoveredNode.category === 'BAD_BOT' ? 'text-red-400' :
                  hoveredNode.category === 'GOOD_BOT' ? 'text-green-400' :
                  hoveredNode.category === 'HUMAN' ? 'text-blue-400' : 'text-white/50'
                }`}>
                  {hoveredNode.category.replace('_', ' ')}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-white/40">Bot Score</p>
                <p className="text-white font-bold">{hoveredNode.botScore}</p>
              </div>
              <div>
                <p className="text-white/40">Trade Count</p>
                <p className="text-white font-bold">{hoveredNode.tradeCount}</p>
              </div>
              <div>
                <p className="text-white/40">Risk Level</p>
                <p className="text-white font-bold">{hoveredNode.riskLevel}</p>
              </div>
              <div>
                <p className="text-white/40">Type</p>
                <p className="text-white font-bold">{hoveredNode.isCenter ? 'Center' : 'Partner'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-black/90 border border-white/20 rounded-lg p-4">
          <p className="text-white/50 text-xs mb-3 font-semibold">Legend</p>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <span className="text-white/70">Bad Bot</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
              <span className="text-white/70">Good Bot</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-400"></div>
              <span className="text-white/70">Human</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <span className="text-white/70">Suspicious</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-400"></div>
              <span className="text-white/70">Unknown</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-white/10 text-xs text-white/50">
            <p>● Larger nodes = More trades</p>
            <p>● Thicker lines = Stronger connection</p>
            <p>● Click to zoom, Hover for details</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletNetworkGraph;

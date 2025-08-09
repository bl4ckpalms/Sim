import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  Alert,
  LinearProgress,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import AssessmentIcon from '@mui/icons-material/Assessment';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { ModelRecommendation, ContractType } from '../../types/aco';

interface ModelComparisonInterfaceProps {
  recommendations: ModelRecommendation[];
  onSelectModel?: (model: ContractType) => void;
  selectedModel?: ContractType;
}

interface ComparisonMetrics {
  model: ContractType;
  expected_roi: number;
  risk_level: 'low' | 'medium' | 'high';
  confidence: number;
  savings_potential: number;
  loss_potential: number;
  quality_bonus: number;
}

// Constants for calculations
const SAVINGS_MULTIPLIER = 1000000;
const QUALITY_BONUS_MULTIPLIER = 10000;
const LOSS_POTENTIAL = {
  high: 500000,
  medium: 200000,
  low: 50000,
} as const;

const MODEL_DETAILS = {
  [ContractType.MSSP_BASIC_E]: {
    name: 'MSSP Basic Level E',
    description: 'Shared Savings Program with 40% savings rate',
    pros: ['Lower risk', 'Simpler requirements', 'Good for beginners'],
    cons: ['Lower savings rate', 'Limited upside potential'],
    riskFactors: [
      { factor: 'Market volatility', score: 3, impact: 'Low' },
      { factor: 'Regulatory changes', score: 4, impact: 'Medium' },
      { factor: 'Operational complexity', score: 2, impact: 'Low' },
    ],
  },
  [ContractType.MSSP_ENHANCED]: {
    name: 'MSSP Enhanced',
    description: 'Shared Savings Program with 75% savings rate',
    pros: ['Higher savings rate', 'Greater upside potential', 'Advanced features'],
    cons: ['Higher risk', 'More complex requirements'],
    riskFactors: [
      { factor: 'Market volatility', score: 6, impact: 'Medium' },
      { factor: 'Regulatory changes', score: 7, impact: 'High' },
      { factor: 'Operational complexity', score: 8, impact: 'High' },
    ],
  },
  [ContractType.REACH_PROFESSIONAL]: {
    name: 'REACH Professional',
    description: 'Realizing Equity, Access, and Community Health - Professional model',
    pros: ['Equity-focused', 'Professional track', 'Regional benefits'],
    cons: ['Newer model', 'Limited historical data'],
    riskFactors: [
      { factor: 'Market volatility', score: 5, impact: 'Medium' },
      { factor: 'Regulatory changes', score: 6, impact: 'Medium' },
      { factor: 'Operational complexity', score: 7, impact: 'Medium' },
    ],
  },
  [ContractType.REACH_GLOBAL]: {
    name: 'REACH Global',
    description: 'Realizing Equity, Access, and Community Health - Global model',
    pros: ['Comprehensive coverage', 'Global approach', 'Maximum flexibility'],
    cons: ['Highest complexity', 'Significant risk exposure'],
    riskFactors: [
      { factor: 'Market volatility', score: 8, impact: 'High' },
      { factor: 'Regulatory changes', score: 9, impact: 'High' },
      { factor: 'Operational complexity', score: 9, impact: 'High' },
    ],
  },
};

/**
 * Model comparison interface for evaluating different ACO contract options
 */
export const ModelComparisonInterface: React.FC<ModelComparisonInterfaceProps> = ({
  recommendations,
  onSelectModel,
  selectedModel,
}) => {
  const [expandedModel, setExpandedModel] = React.useState<ContractType | null>(null);
  const theme = useTheme();

  const getRiskColor = (riskLevel: string): 'success' | 'warning' | 'error' | 'default' => {
    switch (riskLevel) {
      case 'low':
        return 'success';
      case 'medium':
        return 'warning';
      case 'high':
        return 'error';
      default:
        return 'default';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return <CheckCircleIcon fontSize="small" />;
      case 'medium':
        return <WarningIcon fontSize="small" />;
      case 'high':
        return <ErrorIcon fontSize="small" />;
      default:
        return <TrendingUpIcon fontSize="small" />;
    }
  };

  const getRiskScore = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return { score: 2, label: 'Low Risk', description: 'Minimal potential for losses' };
      case 'medium':
        return { score: 5, label: 'Medium Risk', description: 'Moderate potential for losses' };
      case 'high':
        return { score: 8, label: 'High Risk', description: 'Significant potential for losses' };
      default:
        return { score: 5, label: 'Medium Risk', description: 'Moderate potential for losses' };
    }
  };

  const metricTooltips = {
    expected_roi: 'Expected Return on Investment based on historical performance and current market conditions',
    risk_level: 'Risk assessment considering market volatility, regulatory changes, and operational complexity',
    confidence: 'Statistical confidence level based on data quality and model accuracy',
    savings_potential: 'Projected savings based on performance benchmarks and population characteristics',
    loss_potential: 'Maximum potential losses under adverse conditions',
    quality_bonus: 'Additional revenue from quality performance bonuses',
  };

  const comparisonData: ComparisonMetrics[] = React.useMemo(() =>
    recommendations.map(rec => ({
      model: rec.model,
      expected_roi: rec.expected_roi,
      risk_level: rec.risk_level,
      confidence: rec.confidence,
      savings_potential: rec.expected_roi * SAVINGS_MULTIPLIER,
      loss_potential: LOSS_POTENTIAL[rec.risk_level as keyof typeof LOSS_POTENTIAL] || LOSS_POTENTIAL.medium,
      quality_bonus: rec.confidence * QUALITY_BONUS_MULTIPLIER,
    })), [recommendations]);

  const handleExpandModel = (model: ContractType) => {
    setExpandedModel(expandedModel === model ? null : model);
  };

  const MetricTooltip = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <Tooltip
      title={
        <Box sx={{ p: 1 }}>
          <Typography variant="body2">{title}</Typography>
        </Box>
      }
      placement="top"
      arrow
    >
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
        {children}
        <HelpOutlineIcon fontSize="small" color="action" />
      </Box>
    </Tooltip>
  );

  const RiskBreakdown = ({ model }: { model: ContractType }) => {
    const details = MODEL_DETAILS[model];
    const riskLevel = details.riskFactors[0]?.impact.toLowerCase() || 'medium';
    const riskData = getRiskScore(riskLevel);

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Risk Analysis
        </Typography>
        <List dense>
          {details.riskFactors.map((factor, index) => (
            <ListItem key={index} sx={{ px: 0 }}>
              <ListItemIcon sx={{ minWidth: 30 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: factor.score <= 3 ? 'success.main' :
                                   factor.score <= 6 ? 'warning.main' : 'error.main',
                  }}
                />
              </ListItemIcon>
              <ListItemText
                primary={factor.factor}
                secondary={`Score: ${factor.score}/10 - ${factor.impact} impact`}
              />
            </ListItem>
          ))}
        </List>
        <LinearProgress
          variant="determinate"
          value={riskData.score * 12.5}
          sx={{
            height: 6,
            borderRadius: 3,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              backgroundColor: riskData.score <= 3 ? 'success.main' :
                             riskData.score <= 6 ? 'warning.main' : 'error.main',
            },
          }}
        />
        <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
          {riskData.description}
        </Typography>
      </Box>
    );
  };

  const ModelCard = ({ rec }: { rec: ModelRecommendation }) => {
    const details = MODEL_DETAILS[rec.model];
    const isExpanded = expandedModel === rec.model;
    const isSelected = selectedModel === rec.model;

    return (
      <Card sx={{ 
        height: '100%', 
        transition: 'all 0.3s ease',
        border: isSelected ? `2px solid ${theme.palette.primary.main}` : '1px solid transparent',
        '&:hover': {
          boxShadow: theme.shadows[8],
        },
      }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" component="h3">
              {details.name}
            </Typography>
            <Chip
              label={`${(rec.confidence * 100).toFixed(0)}% confidence`}
              size="small"
              color="primary"
              variant={isSelected ? 'filled' : 'outlined'}
            />
          </Box>

          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            {details.description}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" fontWeight="bold">
                Expected ROI
              </Typography>
              <Typography variant="body2" fontWeight="bold" color="primary">
                {(rec.expected_roi * 100).toFixed(1)}%
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" fontWeight="bold">
                Risk Level
              </Typography>
              <Chip
                label={rec.risk_level}
                color={getRiskColor(rec.risk_level)}
                size="small"
                icon={getRiskIcon(rec.risk_level)}
              />
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" fontWeight="bold" gutterBottom>
              Key Benefits:
            </Typography>
            {details.pros.map((pro, index) => (
              <Typography key={index} variant="body2" color="textSecondary" sx={{ ml: 2, mb: 0.5 }}>
                • {pro}
              </Typography>
            ))}
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" fontWeight="bold" gutterBottom>
              Considerations:
            </Typography>
            {details.cons.map((con, index) => (
              <Typography key={index} variant="body2" color="textSecondary" sx={{ ml: 2, mb: 0.5 }}>
                • {con}
              </Typography>
            ))}
          </Box>

          <Button
            variant="text"
            size="small"
            onClick={() => handleExpandModel(rec.model)}
            endIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            sx={{ mb: 1 }}
          >
            {isExpanded ? 'Hide Details' : 'Show Details'}
          </Button>

          <Collapse in={isExpanded}>
            <RiskBreakdown model={rec.model} />
          </Collapse>

          <Divider sx={{ my: 2 }} />

          <Alert 
            severity={rec.risk_level === 'high' ? 'warning' : 'info'}
            sx={{ mb: 2 }}
            icon={<AssessmentIcon />}
          >
            <Typography variant="body2">
              <strong>Recommendation:</strong> {rec.recommendation}
            </Typography>
          </Alert>

          <Button
            variant={isSelected ? "contained" : "outlined"}
            fullWidth
            onClick={() => onSelectModel?.(rec.model)}
            size="large"
            sx={{ 
              fontWeight: 'bold',
              py: 1.5,
            }}
          >
            {isSelected ? "✓ Currently Selected" : "Select This Model"}
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Model Comparison Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Compare different ACO contract models to find the best fit for your organization. 
          Click on any model to expand detailed risk analysis and selection guidance.
        </Typography>
      </Box>

      {/* Comparison Table with Tooltips */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Detailed Comparison Matrix
          </Typography>
          
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <MetricTooltip title="ACO Contract Model">
                      <Typography variant="subtitle2">Model</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="right">
                    <MetricTooltip title={metricTooltips.expected_roi}>
                      <Typography variant="subtitle2">Expected ROI</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="center">
                    <MetricTooltip title={metricTooltips.risk_level}>
                      <Typography variant="subtitle2">Risk Level</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="right">
                    <MetricTooltip title={metricTooltips.confidence}>
                      <Typography variant="subtitle2">Confidence</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="right">
                    <MetricTooltip title={metricTooltips.savings_potential}>
                      <Typography variant="subtitle2">Savings Potential</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="right">
                    <MetricTooltip title={metricTooltips.loss_potential}>
                      <Typography variant="subtitle2">Loss Potential</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="right">
                    <MetricTooltip title={metricTooltips.quality_bonus}>
                      <Typography variant="subtitle2">Quality Bonus</Typography>
                    </MetricTooltip>
                  </TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {comparisonData.map((row) => (
                  <TableRow
                    key={row.model}
                    sx={{
                      backgroundColor: selectedModel === row.model ? 'action.selected' : 'inherit',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                  >
                    <TableCell>
                      <Box>
                        <Typography variant="body1" fontWeight="bold">
                          {MODEL_DETAILS[row.model].name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {MODEL_DETAILS[row.model].description}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold" color="primary">
                        {(row.expected_roi * 100).toFixed(1)}%
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={row.risk_level}
                        color={getRiskColor(row.risk_level)}
                        size="small"
                        icon={getRiskIcon(row.risk_level)}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {(row.confidence * 100).toFixed(0)}%
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        ${row.savings_potential.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="error">
                        ${row.loss_potential.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="success.main">
                        ${row.quality_bonus.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        variant={selectedModel === row.model ? "contained" : "outlined"}
                        size="small"
                        onClick={() => onSelectModel?.(row.model)}
                      >
                        {selectedModel === row.model ? "✓" : "Select"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Model Selection Cards */}
      <Grid container spacing={3}>
        {recommendations.map((rec) => (
          <Grid item xs={12} md={6} lg={3} key={rec.model}>
            <ModelCard rec={rec} />
          </Grid>
        ))}
      </Grid>

      {/* Selection Guidance */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Selection Guidance
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                <Typography variant="h6">Conservative Approach</Typography>
                <Typography variant="body2" color="textSecondary">
                  Choose MSSP Basic E for lower risk and steady returns
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <AssessmentIcon sx={{ fontSize: 48, color: 'warning.main', mb: 1 }} />
                <Typography variant="h6">Balanced Strategy</Typography>
                <Typography variant="body2" color="textSecondary">
                  MSSP Enhanced offers good balance of risk and reward
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center', p: 2 }}>
                <TrendingUpIcon sx={{ fontSize: 48, color: 'info.main', mb: 1 }} />
                <Typography variant="h6">Aggressive Growth</Typography>
                <Typography variant="body2" color="textSecondary">
                  REACH models for maximum upside potential
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};
/**
 * Simplified PDF export utility for ACO simulation results
 * Uses browser's native print functionality as fallback
 */

export interface PDFExportOptions {
  includeCharts?: boolean;
  includeConfiguration?: boolean;
  includeRecommendations?: boolean;
}

export class PDFExportService {
  /**
   * Export simulation results using browser print functionality
   */
  async exportSimulationResults(
    results: any,
    configuration: any,
    options: PDFExportOptions = {}
  ): Promise<void> {
    const {
      includeCharts = true,
      includeConfiguration = true,
      includeRecommendations = true,
    } = options;

    try {
      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Could not open print window');
      }

      const htmlContent = this.generatePrintHTML(results, configuration, {
        includeCharts,
        includeConfiguration,
        includeRecommendations,
      });

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Wait for content to load, then print
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 1000);

    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  }

  /**
   * Generate HTML content for printing
   */
  private generatePrintHTML(
    results: any,
    configuration: any,
    options: PDFExportOptions
  ): string {
    const {
      includeCharts,
      includeConfiguration,
      includeRecommendations,
    } = options;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>ACO Simulation Report - ${configuration.aco_name}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
            color: #333;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #1976d2;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          .section h2 {
            color: #1976d2;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
          }
          .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
          }
          .metric-card {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            text-align: center;
          }
          .metric-value {
            font-size: 24px;
            font-weight: bold;
            color: #1976d2;
          }
          .metric-label {
            font-size: 14px;
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f2f2f2;
          }
          .disclaimer {
            font-size: 12px;
            color: #666;
            font-style: italic;
            margin-top: 40px;
          }
          @media print {
            body { margin: 0; }
            .section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>ACO Simulation Report</h1>
          <h2>${configuration.aco_name}</h2>
          <p>Generated on: ${new Date().toLocaleDateString()}</p>
          <p>Contract Type: ${configuration.contract_type}</p>
        </div>

        ${includeConfiguration ? this.generateConfigurationSection(configuration) : ''}

        ${results ? this.generateResultsSection(results) : ''}

        ${includeRecommendations && results?.recommendations ? this.generateRecommendationsSection(results.recommendations) : ''}

        <div class="disclaimer">
          <p><strong>Disclaimer:</strong> This simulation is based on historical data and statistical modeling. 
          Actual results may vary. Please consult with healthcare financial advisors.</p>
        </div>
      </body>
      </html>
    `;
  }

  private generateConfigurationSection(configuration: any): string {
    return `
      <div class="section">
        <h2>Configuration Summary</h2>
        <div class="grid">
          <div class="metric-card">
            <div class="metric-value">${configuration.population.total_beneficiaries.toLocaleString()}</div>
            <div class="metric-label">Total Beneficiaries</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${configuration.population.average_risk_score.toFixed(3)}</div>
            <div class="metric-label">Average Risk Score</div>
          </div>
        </div>
        
        <table>
          <tr><th>Parameter</th><th>Value</th></tr>
          <tr><td>ACO Name</td><td>${configuration.aco_name}</td></tr>
          <tr><td>Contract Type</td><td>${configuration.contract_type}</td></tr>
          <tr><td>County FIPS</td><td>${configuration.county_fips || 'N/A'}</td></tr>
          <tr><td>Aged Dual Eligible</td><td>${configuration.population.aged_dual.toLocaleString()}</td></tr>
          <tr><td>Aged Non-Dual</td><td>${configuration.population.aged_non_dual.toLocaleString()}</td></tr>
          <tr><td>Disabled</td><td>${configuration.population.disabled.toLocaleString()}</td></tr>
          <tr><td>ESRD</td><td>${configuration.population.esrd.toLocaleString()}</td></tr>
          <tr><td>Historical Benchmark</td><td>$${configuration.benchmark.historical_benchmark.toLocaleString()}</td></tr>
          <tr><td>Updated Benchmark</td><td>$${configuration.benchmark.updated_benchmark.toLocaleString()}</td></tr>
          <tr><td>Regional Adjustment</td><td>${(configuration.benchmark.regional_adjustment * 100).toFixed(1)}%</td></tr>
          <tr><td>National Trend</td><td>${(configuration.benchmark.national_trend * 100).toFixed(1)}%</td></tr>
          <tr><td>Quality Score</td><td>${configuration.quality_score.total_score.toFixed(1)}%</td></tr>
        </table>
      </div>
    `;
  }

  private generateResultsSection(results: any): string {
    const expectedROI = ((results.summary_statistics.expected_shared_savings / (results.summary_statistics.per_capita_expenditures.mean * 10000)) * 100).toFixed(1);
    
    return `
      <div class="section">
        <h2>Simulation Results</h2>
        <div class="grid">
          <div class="metric-card">
            <div class="metric-value">${expectedROI}%</div>
            <div class="metric-label">Expected ROI</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">$${results.summary_statistics.expected_shared_savings.toLocaleString()}</div>
            <div class="metric-label">Expected Shared Savings</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${(results.summary_statistics.probability_of_savings * 100).toFixed(1)}%</div>
            <div class="metric-label">Probability of Savings</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${results.simulation_parameters.iterations.toLocaleString()}</div>
            <div class="metric-label">Iterations</div>
          </div>
        </div>

        <h3>Statistical Summary - Shared Savings</h3>
        <table>
          <tr><th>Statistic</th><th>Value</th></tr>
          <tr><td>Mean</td><td>$${results.summary_statistics.shared_savings.mean.toLocaleString()}</td></tr>
          <tr><td>Median</td><td>$${results.summary_statistics.shared_savings.median.toLocaleString()}</td></tr>
          <tr><td>Standard Deviation</td><td>$${results.summary_statistics.shared_savings.std.toLocaleString()}</td></tr>
          <tr><td>5th Percentile</td><td>$${results.summary_statistics.shared_savings.p5.toLocaleString()}</td></tr>
          <tr><td>25th Percentile</td><td>$${results.summary_statistics.shared_savings.p25.toLocaleString()}</td></tr>
          <tr><td>75th Percentile</td><td>$${results.summary_statistics.shared_savings.p75.toLocaleString()}</td></tr>
          <tr><td>95th Percentile</td><td>$${results.summary_statistics.shared_savings.p95.toLocaleString()}</td></tr>
        </table>

        <h3>Risk Metrics</h3>
        <table>
          <tr><th>Metric</th><th>Value</th></tr>
          <tr><td>Value at Risk (95%)</td><td>$${results.risk_metrics.value_at_risk_95.savings.toLocaleString()}</td></tr>
          <tr><td>Maximum Potential Savings</td><td>$${results.risk_metrics.maximum_potential_savings.toLocaleString()}</td></tr>
          <tr><td>Maximum Potential Loss</td><td>$${results.risk_metrics.maximum_potential_loss.toLocaleString()}</td></tr>
        </table>
      </div>
    `;
  }

  private generateRecommendationsSection(recommendations: any[]): string {
    return `
      <div class="section">
        <h2>Model Recommendations</h2>
        <table>
          <tr><th>Model</th><th>Expected ROI</th><th>Risk Level</th><th>Confidence</th></tr>
          ${recommendations.map(rec => `
            <tr>
              <td>${rec.model}</td>
              <td>${(rec.expected_roi * 100).toFixed(1)}%</td>
              <td>${rec.risk_level}</td>
              <td>${(rec.confidence * 100).toFixed(0)}%</td>
            </tr>
          `).join('')}
        </table>
      </div>
    `;
  }

  /**
   * Download data as CSV
   */
  exportToCSV(data: any[], filename: string): void {
    const csvContent = this.convertToCSV(data);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  private convertToCSV(data: any[]): string {
    if (!data || data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    
    const csvRows = data.map(row => 
      headers.map(header => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value;
      }).join(',')
    );

    return [csvHeaders, ...csvRows].join('\n');
  }
}

export const pdfExportService = new PDFExportService();
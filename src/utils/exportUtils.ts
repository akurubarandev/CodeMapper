import html2canvas from 'html2canvas';
import { ExportOptions } from '@/types';

export class ExportUtils {
  static async exportToImage(
    element: HTMLElement,
    options: ExportOptions
  ): Promise<string> {
    const {
      format = 'png',
      quality = 1,
      width,
      height,
      backgroundColor = '#ffffff',
    } = options;

    const canvas = await html2canvas(element, {
      backgroundColor,
      scale: quality,
      width,
      height,
      useCORS: true,
      allowTaint: true,
      logging: false,
    });

    return canvas.toDataURL(`image/${format}`, quality);
  }

  static async exportToSVG(element: HTMLElement): Promise<string> {
    // This is a simplified SVG export
    // In a real application, you might want to use a more sophisticated SVG conversion
    const rect = element.getBoundingClientRect();
    const styles = window.getComputedStyle(element);
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${rect.width}" height="${rect.height}">`;
    svg += `<rect width="100%" height="100%" fill="${styles.backgroundColor}"/>`;
    svg += `<text x="50%" y="50%" text-anchor="middle" dy=".3em" font-family="${styles.fontFamily}" font-size="${styles.fontSize}" fill="${styles.color}">`;
    svg += element.textContent || 'Exported Content';
    svg += '</text></svg>';
    
    return svg;
  }

  static downloadDataURL(dataURL: string, filename: string): void {
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  static async exportVisualization(
    element: HTMLElement,
    format: 'png' | 'jpeg' | 'svg',
    filename?: string
  ): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const defaultFilename = `visualization-${timestamp}.${format}`;
    
    let dataURL: string;
    
    if (format === 'svg') {
      dataURL = await this.exportToSVG(element);
    } else {
      dataURL = await this.exportToImage(element, {
        format,
        quality: format === 'jpeg' ? 0.9 : 1,
      });
    }
    
    this.downloadDataURL(dataURL, filename || defaultFilename);
  }

  static generateShareableLink(data: any, options: {
    includeData?: boolean;
    includeVisualization?: boolean;
    expiration?: number;
  } = {}): string {
    const {
      includeData = true,
      includeVisualization = false,
      expiration = 24, // hours
    } = options;

    const payload = {
      timestamp: Date.now(),
      expiration: Date.now() + (expiration * 60 * 60 * 1000),
      data: includeData ? data : null,
      visualization: includeVisualization ? {
        type: 'tree', // Default visualization type
        layout: 'horizontal',
      } : null,
    };

    // In a real application, you would encode this and create a shareable URL
    // For now, we'll use a simple base64 encoding
    const encoded = btoa(JSON.stringify(payload));
    return `${window.location.origin}/share/${encoded}`;
  }

  static printFriendlyLayout(element: HTMLElement): void {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Unable to open print window');
    }

    const styles = `
      <style>
        body { 
          font-family: 'Inter', sans-serif; 
          margin: 0; 
          padding: 20px; 
          background: white;
          color: #111827;
        }
        .print-header {
          border-bottom: 2px solid #1E3A8A;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .print-title {
          font-size: 24px;
          font-weight: bold;
          color: #1E3A8A;
          margin: 0;
        }
        .print-subtitle {
          font-size: 14px;
          color: #6B7280;
          margin: 5px 0 0 0;
        }
        .print-content {
          font-size: 12px;
          line-height: 1.5;
        }
        @media print {
          body { margin: 0; }
          .print-header { page-break-after: avoid; }
        }
      </style>
    `;

    const content = `
      <div class="print-header">
        <h1 class="print-title">CodeMapper Visualization</h1>
        <p class="print-subtitle">Generated on ${new Date().toLocaleString()}</p>
      </div>
      <div class="print-content">
        ${element.innerHTML}
      </div>
    `;

    printWindow.document.write(styles + content);
    printWindow.document.close();
    printWindow.print();
  }

  static async exportToPDF(element: HTMLElement, filename?: string): Promise<void> {
    // This is a simplified PDF export using html2canvas
    // In a real application, you might want to use a proper PDF library like jsPDF
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Create a simple PDF-like structure
    const pdfContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>CodeMapper Export</title>
          <style>
            body { margin: 0; padding: 20px; font-family: 'Inter', sans-serif; }
            img { max-width: 100%; height: auto; }
            .header { text-align: center; margin-bottom: 20px; }
            .title { font-size: 24px; font-weight: bold; color: #1E3A8A; }
            .subtitle { font-size: 14px; color: #6B7280; margin-top: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">CodeMapper Visualization</div>
            <div class="subtitle">Generated on ${new Date().toLocaleString()}</div>
          </div>
          <img src="${imgData}" alt="Visualization" />
        </body>
      </html>
    `;

    const blob = new Blob([pdfContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `visualization-${Date.now()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export async function generateStatementPDF(statementData: {
  account: any;
  transactions: any[];
  startDate: string;
  endDate: string;
}) {
  // This would typically use a library like jsPDF or PDFKit
  // For now, we'll create a simple HTML-based PDF generation
  const { account, transactions, startDate, endDate } = statementData;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Account Statement</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .account-info { margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .amount-credit { color: green; }
        .amount-debit { color: red; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Capital Bankers</h1>
        <h2>Account Statement</h2>
        <p>${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}</p>
      </div>
      
      <div class="account-info">
        <h3>Account Information</h3>
        <p><strong>Account Name:</strong> ${account.accountName}</p>
        <p><strong>Account Number:</strong> ${account.accountNumber}</p>
        <p><strong>Account Type:</strong> ${account.accountType}</p>
        <p><strong>Current Balance:</strong> $${parseFloat(account.balance).toFixed(2)}</p>
      </div>
      
      <h3>Transaction History</h3>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Reference</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          ${transactions.map(tx => `
            <tr>
              <td>${new Date(tx.createdAt).toLocaleDateString()}</td>
              <td>${tx.description}</td>
              <td>${tx.reference || '-'}</td>
              <td class="${parseFloat(tx.amount) >= 0 ? 'amount-credit' : 'amount-debit'}">
                ${parseFloat(tx.amount) >= 0 ? '+' : ''}$${Math.abs(parseFloat(tx.amount)).toFixed(2)}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #666;">
        <p>This statement was generated on ${new Date().toLocaleDateString()}</p>
        <p>SecureBank - Your trusted financial partner</p>
      </div>
    </body>
    </html>
  `;

  // Create a blob and download
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `statement-${account.accountNumber}-${startDate}-${endDate}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

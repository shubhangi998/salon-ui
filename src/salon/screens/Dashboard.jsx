import React from 'react';
import { Scissors, Receipt, CreditCard, AlertCircle, UserCircle } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import { formatCurrency } from '../../utils/currencyUtils';
import { formatDate, isToday } from '../../utils/dateUtils';

export default function Dashboard({ bills, customers, catalog, onNavigate }) {
  const todaysBills = bills.filter((bill) => isToday(bill.createdAt));
  const todaysRevenue = todaysBills.reduce((sum, bill) => sum + bill.paidAmount, 0);
  const totalDue = bills.reduce((sum, bill) => sum + bill.remainingAmount, 0);

  const duesList = bills
    .filter((bill) => bill.remainingAmount > 0)
    .sort((a, b) => b.remainingAmount - a.remainingAmount)
    .slice(0, 5);

  const recentBills = [...bills].reverse().slice(0, 5);

  if (catalog.length === 0) {
    return (
      <EmptyState
        icon={Scissors}
        title="Add your services first"
        body="Set up your service catalog with prices before you can create a bill."
        actionLabel="Go to Services"
        onAction={() => onNavigate('catalog')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-6 gap-5">
        <StatCard
          label="Bills today"
          value={todaysBills.length}
          icon={Receipt}
          tone="teal"
        />

        <StatCard
          label="Collected today"
          value={formatCurrency(todaysRevenue)}
          icon={CreditCard}
          tone="teal"
        />

        <StatCard
          label="Outstanding dues"
          value={formatCurrency(totalDue)}
          icon={AlertCircle}
          tone="amber"
        />

        <StatCard
          label="Customers"
          value={customers.length}
          icon={UserCircle}
          tone="stone"
        />

        {/* Recent Bills */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Recent Bills</h3>
          </div>

          {recentBills.length === 0 ? (
            <div className="empty-dues">
              No bills available
            </div>
          ) : (
            <div className="dues-list">
              {recentBills.map((bill) => (
                <div key={bill.id} className="due-row">
                  <div className="due-left">
                    <div className="customer-avatar">
                      {bill.customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="customer-details">
                      <p className="customer-name">
                        {bill.customerName}
                      </p>

                      <p className="bill-number">
                        #{bill.billNumber} • {formatDate(bill.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="due-right">
                    <span
                      className={`status-chip ${
                        bill.status === 'PAID'
                          ? 'status-chip-paid'
                          : bill.status === 'PARTIALLY_PAID'
                          ? 'status-chip-partial'
                          : 'status-chip-unpaid'
                      }`}
                    >
                      {bill.status.replace('_', ' ')}
                    </span>

                    <span className="bill-amount">
                      {formatCurrency(bill.discountedAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Customers with Dues */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Customers with dues</h3>
          </div>

          {duesList.length === 0 ? (
            <div className="empty-dues">
              🎉 No outstanding dues
            </div>
          ) : (
            <div className="dues-list">
              {duesList.map((bill) => (
                <div key={bill.id} className="due-row">
                  <div className="due-left">
                    <div className="customer-avatar">
                      {bill.customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="customer-details">
                      <p className="customer-name">
                        {bill.customerName}
                      </p>

                      <p className="bill-number">
                        #{bill.billNumber}
                      </p>
                    </div>
                  </div>

                  <div className="due-right">
                    <span className="due-badge">
                      Due
                    </span>

                    <span className="due-amount">
                      {formatCurrency(bill.remainingAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
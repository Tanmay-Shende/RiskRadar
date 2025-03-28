import React from 'react';
import { useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

type TransactionStatus = 'blocked' | 'approved' | 'under_review' | 'manual_review';

interface Transaction {
  id: number;
  transactionId: string;
  amount: number;
  riskScore: number;
  status: TransactionStatus;
  createdAt: string;
  ipAddress: string;
  user?: {
    id: number;
    fullName: string;
    username: string;
    avatarUrl?: string;
  };
}

interface FlaggedTransactionsProps {
  transactions: Transaction[];
  loading?: boolean;
}

export default function FlaggedTransactions({ transactions, loading = false }: FlaggedTransactionsProps) {
  const [, navigate] = useLocation();

  const handleRowClick = (transactionId: string) => {
    navigate(`/transactions/${transactionId}`);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (e) {
      return "Unknown time";
    }
  };

  const getStatusBadgeClasses = (status: TransactionStatus) => {
    switch (status) {
      case 'blocked':
        return 'bg-red-100 text-red-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'manual_review':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: TransactionStatus) => {
    switch (status) {
      case 'blocked':
        return 'Blocked';
      case 'approved':
        return 'Approved';
      case 'under_review':
        return 'Under Review';
      case 'manual_review':
        return 'Manual Review';
      default:
        return status;
    }
  };

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="border-b border-gray-100 p-5 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Recent Flagged Transactions</CardTitle>
        <Button variant="link" className="text-primary-600 p-0 h-auto text-sm">
          View All
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-4">
            <div className="animate-pulse space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mt-2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction ID
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Risk Score
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr 
                    key={transaction.id} 
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleRowClick(transaction.transactionId)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <UserAvatar
                          user={transaction.user}
                          size="sm"
                          className="flex-shrink-0"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {transaction.user?.fullName || 'Unknown User'}
                          </div>
                          <div className="text-xs text-gray-500">
                            IP: {transaction.ipAddress}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-mono">{transaction.transactionId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatAmount(Number(transaction.amount))}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-danger-100 text-danger-800 font-medium text-xs mr-2">
                          {transaction.riskScore}
                        </span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${
                              transaction.riskScore >= 75 ? 'bg-danger-500' : 
                              transaction.riskScore >= 50 ? 'bg-warning-500' : 
                              'bg-primary-500'
                            } h-2 rounded-full`} 
                            style={{ width: `${transaction.riskScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatTime(transaction.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClasses(transaction.status)}`}>
                        {getStatusLabel(transaction.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

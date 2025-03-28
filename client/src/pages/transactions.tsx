import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  RefreshCw, 
  ArrowUpDown, 
  Filter,
  DownloadIcon
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Transaction } from '@/lib/data';

export default function Transactions() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [riskFilter, setRiskFilter] = useState<string>('all');

  // Fetch transactions
  const { data, isLoading, isError, refetch } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions'],
    refetchOnWindowFocus: false
  });

  const transactions: Transaction[] = data || [];

  // Sort and filter transactions
  const filteredAndSortedTransactions = React.useMemo(() => {
    // Filter by search query
    let filtered = transactions.filter((tx) => {
      const lowerQuery = searchQuery.toLowerCase();
      return (
        tx.transactionId.toLowerCase().includes(lowerQuery) ||
        tx.ipAddress?.toLowerCase().includes(lowerQuery) ||
        tx.location?.toLowerCase().includes(lowerQuery) ||
        tx.user?.fullName.toLowerCase().includes(lowerQuery) ||
        tx.user?.username.toLowerCase().includes(lowerQuery)
      );
    });

    // Filter by risk level
    if (riskFilter !== 'all') {
      filtered = filtered.filter((tx) => {
        if (riskFilter === 'high') return tx.riskScore >= 75;
        if (riskFilter === 'medium') return tx.riskScore >= 50 && tx.riskScore < 75;
        if (riskFilter === 'low') return tx.riskScore < 50;
        return true;
      });
    }

    // Sort
    return filtered.sort((a, b) => {
      if (sortField === 'amount') {
        return sortDirection === 'asc' 
          ? Number(a.amount) - Number(b.amount)
          : Number(b.amount) - Number(a.amount);
      }
      
      if (sortField === 'riskScore') {
        return sortDirection === 'asc'
          ? a.riskScore - b.riskScore
          : b.riskScore - a.riskScore;
      }
      
      if (sortField === 'createdAt') {
        return sortDirection === 'asc'
          ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      
      return 0;
    });
  }, [transactions, searchQuery, sortField, sortDirection, riskFilter]);

  // Handle sorting
  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Handle row click to navigate to transaction detail
  const handleRowClick = (transactionId: string) => {
    navigate(`/transactions/${transactionId}`);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusBadgeClasses = (status: string) => {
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

  const getStatusLabel = (status: string) => {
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
    <div>
      {/* Page title and actions */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Transactions</h1>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <DownloadIcon className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[280px]">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Search transactions by ID, user, IP address..."
                  className="pl-9 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Risk Level Filter */}
            <div>
              <div className="bg-white flex items-center rounded-md border border-gray-200 p-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`py-1 px-3 h-auto text-sm rounded-md ${riskFilter === 'all' ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setRiskFilter('all')}
                >
                  All
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`py-1 px-3 h-auto text-sm rounded-md ${riskFilter === 'high' ? 'bg-red-50 text-red-700 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setRiskFilter('high')}
                >
                  High Risk
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`py-1 px-3 h-auto text-sm rounded-md ${riskFilter === 'medium' ? 'bg-yellow-50 text-yellow-700 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setRiskFilter('medium')}
                >
                  Medium Risk
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`py-1 px-3 h-auto text-sm rounded-md ${riskFilter === 'low' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setRiskFilter('low')}
                >
                  Low Risk
                </Button>
              </div>
            </div>

            {/* Advanced Filter Button */}
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-1" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">All Transactions</CardTitle>
          <p className="text-sm text-gray-500">
            {filteredAndSortedTransactions.length} transactions found
          </p>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8">
              <div className="animate-pulse space-y-4">
                <div className="h-12 bg-gray-200 rounded"></div>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          ) : isError ? (
            <div className="text-center p-8 text-red-500">
              Error loading transactions. Please try again.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => toggleSort('createdAt')}
                    >
                      <div className="flex items-center">
                        Time
                        <ArrowUpDown className="ml-1 h-4 w-4" />
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Transaction ID
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => toggleSort('amount')}
                    >
                      <div className="flex items-center">
                        Amount
                        <ArrowUpDown className="ml-1 h-4 w-4" />
                      </div>
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => toggleSort('riskScore')}
                    >
                      <div className="flex items-center">
                        Risk Score
                        <ArrowUpDown className="ml-1 h-4 w-4" />
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAndSortedTransactions.length > 0 ? (
                    filteredAndSortedTransactions.map((transaction) => (
                      <tr 
                        key={transaction.id} 
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleRowClick(transaction.transactionId)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden mr-3">
                              {transaction.user?.avatarUrl ? (
                                <img 
                                  src={transaction.user.avatarUrl} 
                                  alt={transaction.user.fullName} 
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="text-gray-500 text-xs">
                                  {transaction.user?.fullName.charAt(0) || 'U'}
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {transaction.user?.fullName || 'Unknown User'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {transaction.ipAddress || 'No IP'} • {transaction.location || 'Unknown location'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(transaction.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                          {transaction.transactionId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatCurrency(Number(transaction.amount), transaction.currency)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                              transaction.riskScore >= 75 ? 'bg-red-100 text-red-800' : 
                              transaction.riskScore >= 50 ? 'bg-yellow-100 text-yellow-800' : 
                              'bg-blue-100 text-blue-800'
                            } font-medium text-xs mr-2`}>
                              {transaction.riskScore}
                            </span>
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`${
                                  transaction.riskScore >= 75 ? 'bg-red-500' : 
                                  transaction.riskScore >= 50 ? 'bg-yellow-500' : 
                                  'bg-blue-500'
                                } h-2 rounded-full`} 
                                style={{ width: `${transaction.riskScore}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            className={getStatusBadgeClasses(transaction.status)}
                          >
                            {getStatusLabel(transaction.status)}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No transactions found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
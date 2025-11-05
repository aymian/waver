import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Eye, EyeOff, CheckCircle, XCircle, Users, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface PaymentVerification {
  id: string;
  transaction_id: string;
  user_id: string;
  amount: number;
  sender_name: string;
  sender_phone: string;
  screenshot_url: string;
  plan_name: string;
  user_email: string;
}

interface User {
  id: string;
  email: string;
  full_name: string;
  subscription_status: string;
  subscription_plan: string;
  created_at: string;
}

const Manager = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pendingVerifications, setPendingVerifications] = useState<PaymentVerification[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedTab, setSelectedTab] = useState("verifications");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto-refresh every 30 seconds when logged in
  useEffect(() => {
    if (!isLoggedIn) return;

    const interval = setInterval(() => {
      fetchPendingVerifications();
      fetchUsers();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [isLoggedIn]);

  const handleLogin = async () => {
    if (username !== "manager2008" || password !== "harroonn2008") {
      toast.error("Invalid credentials");
      return;
    }
    setIsLoggedIn(true);
    toast.success("Welcome to Manager Dashboard");
    fetchPendingVerifications();
    fetchUsers();
  };

  const fetchPendingVerifications = async () => {
    try {
      setIsRefreshing(true);
      console.log('Fetching pending verifications...');
      
      // First, get all pending verifications
      const { data: verifications, error: verificationsError } = await supabase
        .from('payment_verifications')
        .select('*')
        .eq('verification_status', 'pending')
        .order('created_at', { ascending: false });

      if (verificationsError) {
        console.error('Error fetching verifications:', verificationsError);
        throw verificationsError;
      }

      console.log('Found verifications:', verifications);

      if (!verifications || verifications.length === 0) {
        setPendingVerifications([]);
        return;
      }

      // Get transaction details for each verification
      const transactionIds = verifications.map(v => v.transaction_id);
      const { data: transactions, error: transactionsError } = await supabase
        .from('payment_transactions')
        .select('*')
        .in('id', transactionIds);

      if (transactionsError) {
        console.error('Error fetching transactions:', transactionsError);
        throw transactionsError;
      }

      console.log('Found transactions:', transactions);

      // Get user profiles for email information
      const userIds = verifications.map(v => v.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, full_name, display_name, avatar_url')
        .in('id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      console.log('Found profiles:', profiles);

      // Combine all data
      const formattedData: PaymentVerification[] = verifications.map(verification => {
        const transaction = transactions?.find(t => t.id === verification.transaction_id);
        const profile = profiles?.find(p => p.id === verification.user_id);
        
        return {
          id: verification.id,
          transaction_id: verification.transaction_id,
          user_id: verification.user_id,
          amount: transaction?.amount || 0,
          sender_name: transaction?.sender_name || '',
          sender_phone: transaction?.sender_phone || '',
          screenshot_url: transaction?.screenshot_url || '',
          plan_name: transaction?.plan_id || 'Unknown Plan',
          user_email: profile?.email || `user_${verification.user_id.slice(0, 8)}@example.com`
        };
      });

      console.log('Formatted verifications:', formattedData);
      setPendingVerifications(formattedData);
    } catch (error) {
      console.error('Error fetching verifications:', error);
      setPendingVerifications([]);
    } finally {
      setIsRefreshing(false);
    }
  };

  const fetchUsers = async () => {
    try {
      console.log('Fetching users...');
      
      // Fetch real users from Supabase profiles table
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          id,
          email,
          full_name,
          display_name,
          avatar_url,
          subscription_status,
          subscription_plan,
          subscription_expires_at,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching profiles:', error);
        throw error;
      }

      console.log('Found profiles:', profiles);

      const users: User[] = profiles?.map(profile => ({
        id: profile.id,
        email: profile.email || `user_${profile.id.slice(0, 8)}@example.com`,
        full_name: profile.display_name || profile.full_name || 'Unknown User',
        subscription_status: profile.subscription_status || 'inactive',
        subscription_plan: profile.subscription_plan || 'none',
        created_at: profile.created_at
      })) || [];
      
      console.log('Formatted users:', users);
      setUsers(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    }
  };

  const handleApprovePayment = async (verificationId: string) => {
    try {
      // Get verification details
      const verification = pendingVerifications.find(v => v.id === verificationId);
      if (!verification) return;

      // Update verification status
      const { error: verificationError } = await supabase
        .from('payment_verifications')
        .update({
          verification_status: 'approved',
          verified_at: new Date().toISOString()
        })
        .eq('id', verificationId);

      if (verificationError) throw verificationError;

      // Update transaction status
      const { error: transactionError } = await supabase
        .from('payment_transactions')
        .update({ status: 'approved' })
        .eq('id', verification.transaction_id);

      if (transactionError) throw transactionError;

      // Calculate correct subscription duration based on plan
      const planDurations = {
        'starter': 2,
        'pro': 5,
        'weekly': 7,
        'monthly': 30,
        '3-month': 90,
        '6-month': 180,
        'yearly-vip': 365
      };
      
      const durationDays = planDurations[verification.plan_name] || 30;
      const expirationDate = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);

      // Activate user subscription
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          subscription_status: 'active',
          subscription_plan: verification.plan_name,
          subscription_expires_at: expirationDate.toISOString()
        })
        .eq('id', verification.user_id);

      if (profileError) throw profileError;

      toast.success("Payment approved and subscription activated");
      fetchPendingVerifications();
      fetchUsers();
    } catch (error) {
      console.error('Error approving payment:', error);
      toast.error("Failed to approve payment");
    }
  };

  const handleRejectPayment = async (verificationId: string) => {
    try {
      toast.success("Payment rejected");
      fetchPendingVerifications();
    } catch (error) {
      toast.error("Failed to reject payment");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Manager Login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="manager2008"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <Button onClick={handleLogin} className="w-full" size="lg">
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Manager Dashboard</h1>
          <Button onClick={() => setIsLoggedIn(false)} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList>
            <TabsTrigger value="verifications">Payment Verifications ({pendingVerifications.length})</TabsTrigger>
            <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="verifications" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Pending Verifications</h2>
              <Button 
                onClick={fetchPendingVerifications} 
                variant="outline"
                disabled={isRefreshing}
              >
                {isRefreshing ? "Refreshing..." : "Refresh"}
              </Button>
            </div>
            
            {pendingVerifications.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <CheckCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No pending verifications</p>
                </CardContent>
              </Card>
            ) : (
              pendingVerifications.map((verification) => (
                <Card key={verification.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start gap-6">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{verification.sender_name}</h3>
                            <p className="text-sm text-muted-foreground">{verification.user_email}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Plan:</span>
                            <p>{verification.plan_name}</p>
                          </div>
                          <div>
                            <span className="font-medium">Amount:</span>
                            <p>{verification.amount.toLocaleString()} RWF</p>
                          </div>
                          <div>
                            <span className="font-medium">Sender Phone:</span>
                            <p>{verification.sender_phone}</p>
                          </div>
                          <div>
                            <span className="font-medium">Status:</span>
                            <Badge variant="secondary">Pending</Badge>
                          </div>
                        </div>

                        {verification.screenshot_url && (
                          <div>
                            <span className="font-medium text-sm">Payment Screenshot:</span>
                            <div className="mt-2 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                                  <span className="text-xs text-blue-600 font-medium">IMG</span>
                                </div>
                                <div>
                                  <p className="text-sm font-medium">Screenshot uploaded</p>
                                  <p className="text-xs text-muted-foreground">Payment proof image</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2">
                        <Button
                          onClick={() => handleApprovePayment(verification.id)}
                          className="bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleRejectPayment(verification.id)}
                          variant="destructive"
                          size="sm"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">User Management</h2>
              <Button onClick={fetchUsers} variant="outline">
                Refresh
              </Button>
            </div>
            
            <div className="grid gap-4">
              {users.map((user) => (
                <Card key={user.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{user.full_name}</h3>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <Badge 
                            variant={user.subscription_status === 'active' ? 'default' : 'secondary'}
                          >
                            {user.subscription_status}
                          </Badge>
                          {user.subscription_plan && user.subscription_plan !== 'none' && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {user.subscription_plan}
                            </p>
                          )}
                        </div>
                        
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Manager;

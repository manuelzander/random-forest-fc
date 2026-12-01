import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { PoundSterling, AlertCircle, TrendingUp, TrendingDown, Calendar, Users, CheckCircle, User, AlertTriangle, Pencil, Download } from 'lucide-react';
import { format } from 'date-fns';
import { buildOverallDebt, type PlayerDebtSummary, type FinancialGame, type FinancialSignup, type FinancialPlayer, type FinancialGuest, type FinancialProfile } from '@/utils/overallDebt';
import { fetchAllPages } from '@/lib/fetchAllPages';


const AdminDebtManagement = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [playerSummaries, setPlayerSummaries] = useState<PlayerDebtSummary[]>([]);
  const [editingCredit, setEditingCredit] = useState<{ id: string; value: string } | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerDebtSummary | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    fetchDebtData();
  }, []);

  const fetchDebtData = async () => {
    setLoading(true);
    try {
      const [liveGames, archivedGames, liveSignups, archivedSignups, players, guests, profiles] = await Promise.all([
        fetchAllPages<FinancialGame>((from, to) => supabase.from('games_schedule').select('id, scheduled_at, pitch_size, total_cost').order('id').range(from, to)),
        fetchAllPages<FinancialGame>((from, to) => supabase.from('archived_games_schedule').select('id, scheduled_at, pitch_size, total_cost').order('id').range(from, to)),
        fetchAllPages<FinancialSignup>((from, to) => supabase.from('games_schedule_signups').select('id, game_schedule_id, player_id, guest_id, guest_name, is_guest, signed_up_at, last_minute_dropout').order('id').range(from, to)),
        fetchAllPages<FinancialSignup>((from, to) => supabase.from('archived_games_schedule_signups').select('id, game_schedule_id, player_id, guest_id, guest_name, is_guest, signed_up_at, last_minute_dropout').order('id').range(from, to)),
        fetchAllPages<FinancialPlayer>((from, to) => supabase.from('players').select('id, name, user_id').order('id').range(from, to)),
        fetchAllPages<FinancialGuest>((from, to) => supabase.from('guests').select('id, name, credit, claimed_by').order('id').range(from, to)),
        fetchAllPages<FinancialProfile>((from, to) => supabase.from('profiles').select('user_id, credit, display_name').order('id').range(from, to)),
      ]);
      const summaries = buildOverallDebt([...liveGames, ...archivedGames], [...liveSignups, ...archivedSignups], players, guests, profiles);
      setSelectedPlayer(current => current ? summaries.find(summary => summary.key === current.key) || null : null);
      setPlayerSummaries(summaries);
      console.log('Debt data loaded successfully:', summaries.length, 'entries');
    } catch (error) {
      console.error('Error fetching debt data:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load debt information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateCredit = async (summary: PlayerDebtSummary, newCredit: number) => {
    try {
      if (!Number.isFinite(newCredit) || !summary.canEditCredit) throw new Error('Invalid credit update');
      const request = summary.isGuest && summary.guestId
        ? supabase.from('guests').update({ credit: newCredit }).eq('id', summary.guestId).select('id')
        : summary.userId
          ? supabase.from('profiles').update({ credit: newCredit }).eq('user_id', summary.userId).select('id')
          : null;
      if (!request) throw new Error('No saved credit account');
      const { data, error } = await request;
      if (error) throw error;
      if (!data?.length) throw new Error('Credit was not saved');

      toast({
        title: "Success",
        description: "Credit updated successfully"
      });

      setEditingCredit(null);
      await fetchDebtData();
    } catch (error) {
      console.error('Error updating credit:', error);
      toast({
        title: "Error",
        description: "Failed to update credit",
        variant: "destructive",
      });
    }
  };

  const totals = playerSummaries.reduce(
    (acc, summary) => ({
      debt: acc.debt + summary.totalDebt,
      credit: acc.credit + summary.credit,
      netBalance: acc.netBalance + summary.netBalance
    }),
    { debt: 0, credit: 0, netBalance: 0 }
  );

  const exportToCSV = () => {
    const headers = ['Player', 'Type', 'Games', 'Debt (£)', 'Credit (£)', 'Balance (£)'];
    const rows = playerSummaries.map(summary => [
      summary.playerName,
      summary.isGuest ? 'Guest' : summary.isVerified ? 'Verified' : 'Unverified',
      summary.gamesOwed.length,
      summary.totalDebt.toFixed(2),
      summary.credit.toFixed(2),
      summary.netBalance.toFixed(2)
    ]);
    
    // Add totals row
    rows.push(['TOTAL', '', playerSummaries.length, totals.debt.toFixed(2), totals.credit.toFixed(2), totals.netBalance.toFixed(2)]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `player-debt-credit-all-seasons-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    
    toast({
      title: "Exported",
      description: "Player debt & credit data exported to CSV"
    });
  };

  const exportPlayerDetails = (player: PlayerDebtSummary) => {
    const headers = ['Date', 'Pitch', 'Cost (£)', 'Position', 'Status', 'Signup Time'];
    const rows = player.gamesOwed.map(game => [
      format(new Date(game.gameDate), 'MMM d, yyyy h:mm a'),
      game.pitchSize,
      game.costPerPlayer.toFixed(2),
      game.position,
      game.isDropout ? 'Dropout' : 'Played',
      format(new Date(game.signupDate), 'MMM d, yyyy h:mm a')
    ]);
    
    // Add summary rows
    rows.push([]);
    rows.push(['Total Games', '', player.gamesOwed.length, '', '', '']);
    rows.push(['Total Debt', '', player.totalDebt.toFixed(2), '', '', '']);
    rows.push(['Credit', '', player.credit.toFixed(2), '', '', '']);
    rows.push(['Net Balance', '', player.netBalance.toFixed(2), '', '', '']);
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${player.playerName.replace(/\s+/g, '-')}-debt-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    
    toast({
      title: "Exported",
      description: `${player.playerName}'s game details exported to CSV`
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="stat-tile text-left">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-destructive" />
              Total Debt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              £{totals.debt.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 hidden sm:block">
              From {playerSummaries.length} players
            </p>
          </CardContent>
        </Card>

        <Card className="stat-tile text-left">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Total Credit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              £{totals.credit.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 hidden sm:block">
              Recorded credit
            </p>
          </CardContent>
        </Card>

        <Card className="stat-tile text-left">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <PoundSterling className="h-4 w-4" />
              Net Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totals.netBalance >= 0 ? 'text-primary' : 'text-destructive'}`}>
              £{totals.netBalance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 hidden sm:block">
              {totals.netBalance >= 0 ? 'Surplus' : 'Outstanding'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Player Debt Table */}
      <Card className="overflow-hidden">
        <CardHeader className="card-header-glass py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="card-header-glass-title">
              <PoundSterling className="card-header-glass-icon h-5 w-5" />
              <span>Player Debt & Credit <span className="ml-2 text-xs font-normal normal-case text-muted-foreground">All seasons</span></span>
            </CardTitle>
            <Button size="sm" onClick={exportToCSV} className="bg-primary hover:bg-primary/90">
              <Download className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {playerSummaries.length === 0 ? (
            <div className="empty-tile">
            <p className="text-center text-muted-foreground">
              No debt or credit entries found.
            </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Games</TableHead>
                    <TableHead className="text-right">Debt</TableHead>
                    <TableHead className="text-right">Credit</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {playerSummaries.map((summary) => {
                    const key = summary.key;
                    const isEditing = editingCredit?.id === key;
                    
                    return (
                      <TableRow key={key}>
                        <TableCell className="font-medium">
                          <Button variant="ghost" size="sm"
                            onClick={() => {
                              setSelectedPlayer(summary);
                              setIsDetailsOpen(true);
                            }}
                            className="h-auto p-0 text-left whitespace-normal font-medium text-foreground hover:bg-transparent hover:text-primary"
                          >
                            {summary.playerName}
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {summary.isVerified && (
                              <Badge className="status-badge status-badge-verified">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Verified</span>
                              </Badge>
                            )}
                            {summary.isGuest && (
                              <Badge className="status-badge status-badge-guest">
                                <User className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Guest</span>
                              </Badge>
                            )}
                            {!summary.isGuest && !summary.isVerified && (
                              <Badge className="status-badge status-badge-unverified">
                                <User className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Unverified</span>
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {summary.gamesOwed.length}
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          £{summary.totalDebt.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          {isEditing ? (
                            <div className="flex items-center gap-2 justify-end">
                              <Input
                                type="number"
                                step="0.01"
                                value={editingCredit.value}
                                onChange={(e) => setEditingCredit({ ...editingCredit, value: e.target.value })}
                                className="w-24 h-8 text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                autoFocus
                              />
                              <Button
                                size="sm"
                                onClick={() => updateCredit(summary, parseFloat(editingCredit.value))}
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingCredit(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : !summary.canEditCredit ? (
                            <span className="font-medium text-primary px-2 py-1">
                              £{summary.credit.toFixed(2)}
                            </span>
                          ) : (
                            <Button variant="ghost" size="sm"
                              onClick={() => setEditingCredit({ id: key, value: summary.credit.toString() })}
                              className="inline-flex items-center gap-1.5 font-medium text-primary hover:bg-primary/10 px-2 py-1 rounded transition-colors group"
                            >
                              £{summary.credit.toFixed(2)}
                              <Pencil className="h-3 w-3 opacity-40 group-hover:opacity-100 transition-opacity" />
                            </Button>
                          )}
                        </TableCell>
                        <TableCell className={`text-right font-bold ${summary.netBalance >= 0 ? 'text-primary' : 'text-destructive'}`}>
                          £{summary.netBalance.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Player Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl mx-2 sm:mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader className="pr-8">
            <div className="flex items-center justify-between gap-4">
              <DialogTitle className="flex items-center gap-2">
                <PoundSterling className="h-5 w-5" />
                {selectedPlayer?.playerName} - Game Details
              </DialogTitle>
              {selectedPlayer && (
                <Button size="sm" onClick={() => exportPlayerDetails(selectedPlayer)} className="bg-primary hover:bg-primary/90">
                  <Download className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Export</span>
                </Button>
              )}
            </div>
          </DialogHeader>
          
          {selectedPlayer && (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-destructive" />
                      Total Debt
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-destructive">
                      £{selectedPlayer.totalDebt.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      Credit Balance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">
                      £{selectedPlayer.credit.toFixed(2)}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <PoundSterling className="h-4 w-4" />
                      Net Balance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${selectedPlayer.netBalance >= 0 ? 'text-primary' : 'text-destructive'}`}>
                      £{Math.abs(selectedPlayer.netBalance).toFixed(2)}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Games Table */}
              <div>
                <h3 className="font-semibold mb-2">Game Breakdown</h3>
                 <div className="glass-row-static overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          <span className="sm:hidden">Date</span>
                          <span className="hidden sm:inline">Date</span>
                        </TableHead>
                        <TableHead className="hidden sm:table-cell">Pitch</TableHead>
                        <TableHead className="text-right">Cost</TableHead>
                        <TableHead className="text-center hidden sm:table-cell">Position</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden sm:table-cell">Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedPlayer.gamesOwed.map((game, index) => (
                        <TableRow key={index} className={game.isDropout ? 'bg-destructive/10 border-destructive/30' : ''}>
                          <TableCell className={`font-medium text-xs ${game.isDropout ? 'text-destructive' : 'text-muted-foreground'}`}>
                            <span className={game.isDropout ? 'line-through' : ''}>
                              <span className="sm:hidden">{format(new Date(game.gameDate), 'M/d/yy h:mm a')}</span>
                              <span className="hidden sm:inline">{format(new Date(game.gameDate), 'MMM d, yyyy h:mm a')}</span>
                            </span>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge variant="outline" className="capitalize">
                              {game.pitchSize}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium text-xs">
                            £{game.costPerPlayer.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-center hidden sm:table-cell">
                            <div className="flex items-center justify-center gap-1">
                              <Users className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm font-medium">#{game.position}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {game.isDropout ? (
                              <Badge className="status-badge status-badge-dropout">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Dropout</span>
                              </Badge>
                            ) : (
                              <Badge className="status-badge status-badge-verified">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                <span className="hidden sm:inline">Played</span>
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                            <span className="sm:hidden">{format(new Date(game.signupDate), 'M/d h:mm a')}</span>
                            <span className="hidden sm:inline">{format(new Date(game.signupDate), 'MMM d, h:mm a')}</span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Total */}
              <div className="glass-row-static flex items-center justify-between p-4 font-semibold">
                <span>Total Games:</span>
                <span>{selectedPlayer.gamesOwed.length}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDebtManagement;

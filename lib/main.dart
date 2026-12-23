import 'package:flutter/material.dart';
import 'package:sqflite/sqflite.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const CotisProApp());
}

class CotisProApp extends StatelessWidget {
  const CotisProApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'CotisPro',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF176B87)),
        scaffoldBackgroundColor: const Color(0xFFF4F7F8),
      ),
      home: const CotisProHome(),
    );
  }
}

class Member {
  final int? id;
  final String name;
  final String phone;

  const Member({this.id, required this.name, required this.phone});

  Map<String, Object?> toMap() => {'id': id, 'name': name, 'phone': phone};

  factory Member.fromMap(Map<String, Object?> map) {
    return Member(
      id: map['id'] as int?,
      name: map['name'] as String,
      phone: map['phone'] as String,
    );
  }
}

class Contribution {
  final int id;
  final int memberId;
  final String memberName;
  final int amount;
  final String date;

  const Contribution({
    required this.id,
    required this.memberId,
    required this.memberName,
    required this.amount,
    required this.date,
  });
}

class AppDatabase {
  AppDatabase._();
  static final AppDatabase instance = AppDatabase._();
  static Database? _database;

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await openDatabase(
      'cotispro.db',
      version: 1,
      onCreate: (db, _) async {
        await db.execute('''
          CREATE TABLE members(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL
          )
        ''');
        await db.execute('''
          CREATE TABLE contributions(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member_id INTEGER NOT NULL,
            amount INTEGER NOT NULL,
            date TEXT NOT NULL,
            FOREIGN KEY(member_id) REFERENCES members(id)
          )
        ''');
      },
    );
    return _database!;
  }

  Future<List<Member>> members() async {
    final db = await database;
    final rows = await db.query('members', orderBy: 'name');
    return rows.map(Member.fromMap).toList();
  }

  Future<int> addMember(Member member) async {
    final db = await database;
    return db.insert('members', member.toMap());
  }

  Future<List<Map<String, Object?>>> memberRows() async {
    final db = await database;
    return db.query('members', orderBy: 'name');
  }

  Future<int> addContribution(int memberId, int amount) async {
    final db = await database;
    final now = DateTime.now();
    final date =
        '${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}';
    return db.insert('contributions', {
      'member_id': memberId,
      'amount': amount,
      'date': date,
    });
  }

  Future<List<Contribution>> contributions() async {
    final db = await database;
    final rows = await db.rawQuery('''
      SELECT c.id, c.member_id, m.name AS member_name, c.amount, c.date
      FROM contributions c
      JOIN members m ON m.id = c.member_id
      ORDER BY c.id DESC
    ''');
    return rows
        .map((row) => Contribution(
              id: row['id'] as int,
              memberId: row['member_id'] as int,
              memberName: row['member_name'] as String,
              amount: row['amount'] as int,
              date: row['date'] as String,
            ))
        .toList();
  }

  Future<int> contributionTotal() async {
    final db = await database;
    final row = await db.rawQuery(
      'SELECT COALESCE(SUM(amount), 0) AS total FROM contributions',
    );
    return (row.first['total'] as int?) ?? 0;
  }
}

class CotisProHome extends StatefulWidget {
  const CotisProHome({super.key});

  @override
  State<CotisProHome> createState() => _CotisProHomeState();
}

class _CotisProHomeState extends State<CotisProHome> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final pages = [
      const DashboardPage(),
      const MembersPage(),
      const ContributionsPage(),
    ];
    return Scaffold(
      body: IndexedStack(index: _index, children: pages),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (value) => setState(() => _index = value),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard),
            label: 'Accueil',
          ),
          NavigationDestination(
            icon: Icon(Icons.people_outline),
            selectedIcon: Icon(Icons.people),
            label: 'Membres',
          ),
          NavigationDestination(
            icon: Icon(Icons.payments_outlined),
            selectedIcon: Icon(Icons.payments),
            label: 'Cotisations',
          ),
        ],
      ),
    );
  }
}

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  int total = 0;
  int memberCount = 0;
  int contributionCount = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final db = await AppDatabase.instance.database;
    final memberRows = await db.query('members');
    final contributionRows = await db.query('contributions');
    final grandTotal = await AppDatabase.instance.contributionTotal();
    if (!mounted) return;
    setState(() {
      memberCount = memberRows.length;
      contributionCount = contributionRows.length;
      total = grandTotal;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('CotisPro')),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(
              'Résumé',
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                _StatCard(
                  title: 'Membres',
                  value: '$memberCount',
                  color: const Color(0xFF176B87),
                ),
                _StatCard(
                  title: 'Cotisations',
                  value: '$contributionCount',
                  color: const Color(0xFF64CCC5),
                ),
                _StatCard(
                  title: 'Total',
                  value: '$total FCFA',
                  color: const Color(0xFF1A5D1A),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final Color color;

  const _StatCard({
    required this.title,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 170,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: const [
          BoxShadow(color: Color(0x12000000), blurRadius: 8, offset: Offset(0, 3)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: TextStyle(color: color, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          Text(value, style: Theme.of(context).textTheme.titleLarge),
        ],
      ),
    );
  }
}

class MembersPage extends StatefulWidget {
  const MembersPage({super.key});

  @override
  State<MembersPage> createState() => _MembersPageState();
}

class _MembersPageState extends State<MembersPage> {
  List<Member> members = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final data = await AppDatabase.instance.members();
    if (!mounted) return;
    setState(() => members = data);
  }

  Future<void> _addMember() async {
    final nameController = TextEditingController();
    final phoneController = TextEditingController();
    final saved = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      builder: (context) => Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 20,
          bottom: MediaQuery.of(context).viewInsets.bottom + 20,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameController,
              decoration: const InputDecoration(labelText: 'Nom'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: phoneController,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Téléphone'),
            ),
            const SizedBox(height: 20),
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Ajouter'),
            ),
          ],
        ),
      ),
    );
    if (saved != true) return;
    final name = nameController.text.trim();
    final phone = phoneController.text.trim();
    if (name.isEmpty || phone.isEmpty) return;
    await AppDatabase.instance.addMember(Member(name: name, phone: phone));
    await _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Membres')),
      floatingActionButton: FloatingActionButton(
        onPressed: _addMember,
        child: const Icon(Icons.add),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: members.isEmpty
            ? const Center(child: Text('Aucun membre'))
            : ListView.builder(
                itemCount: members.length,
                itemBuilder: (context, index) {
                  final member = members[index];
                  return ListTile(
                    leading: CircleAvatar(child: Text(member.name.substring(0, 1))),
                    title: Text(member.name),
                    subtitle: Text(member.phone),
                  );
                },
              ),
      ),
    );
  }
}

class ContributionsPage extends StatefulWidget {
  const ContributionsPage({super.key});

  @override
  State<ContributionsPage> createState() => _ContributionsPageState();
}

class _ContributionsPageState extends State<ContributionsPage> {
  List<Contribution> contributions = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final data = await AppDatabase.instance.contributions();
    if (!mounted) return;
    setState(() => contributions = data);
  }

  Future<void> _addContribution() async {
    final members = await AppDatabase.instance.members();
    if (members.isEmpty) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Ajoutez d’abord un membre')),
      );
      return;
    }
    final amountController = TextEditingController();
    Member? selected = members.first;
    final saved = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      builder: (context) => StatefulBuilder(
        builder: (context, setSheetState) => Padding(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 20,
            bottom: MediaQuery.of(context).viewInsets.bottom + 20,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<Member>(
                initialValue: selected,
                items: members
                    .map((member) => DropdownMenuItem(
                          value: member,
                          child: Text(member.name),
                        ))
                    .toList(),
                onChanged: (value) => setSheetState(() => selected = value),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: amountController,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Montant FCFA'),
              ),
              const SizedBox(height: 20),
              FilledButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('Enregistrer'),
              ),
            ],
          ),
        ),
      ),
    );
    if (saved != true || selected?.id == null) return;
    final amount = int.tryParse(amountController.text.trim());
    if (amount == null || amount <= 0) return;
    await AppDatabase.instance.addContribution(selected!.id!, amount);
    await _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cotisations')),
      floatingActionButton: FloatingActionButton(
        onPressed: _addContribution,
        child: const Icon(Icons.add),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: contributions.isEmpty
            ? const Center(child: Text('Aucune cotisation'))
            : ListView.builder(
                itemCount: contributions.length,
                itemBuilder: (context, index) {
                  final contribution = contributions[index];
                  return ListTile(
                    leading: const Icon(Icons.payments),
                    title: Text(contribution.memberName),
                    subtitle: Text(contribution.date),
                    trailing: Text('${contribution.amount} FCFA'),
                  );
                },
              ),
      ),
    );
  }
}

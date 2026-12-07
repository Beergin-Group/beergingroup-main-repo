import 'package:flutter/material.dart';

/// Modal dialog prompting the patient for a skip reason (Task 4.5 / Issue #60)
class SkipReasonDialog extends StatefulWidget {
  final String medicineName;
  final String doseTime;

  const SkipReasonDialog({
    super.key,
    required this.medicineName,
    required this.doseTime,
  });

  static Future<String?> show(
    BuildContext context, {
    required String medicineName,
    required String doseTime,
  }) {
    return showDialog<String>(
      context: context,
      barrierDismissible: true,
      builder: (ctx) => SkipReasonDialog(
        medicineName: medicineName,
        doseTime: doseTime,
      ),
    );
  }

  @override
  State<SkipReasonDialog> createState() => _SkipReasonDialogState();
}

class _SkipReasonDialogState extends State<SkipReasonDialog> {
  final List<String> _commonReasons = [
    'Forgot / Missed dose time',
    'Experiencing side effects / Feeling unwell',
    'Doctor advised to temporarily pause',
    'Medication is out of stock',
    'Other reason',
  ];

  late String _selectedReason;
  final TextEditingController _customController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _selectedReason = _commonReasons.first;
  }

  @override
  void dispose() {
    _customController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isOther = _selectedReason == 'Other reason';

    return AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      title: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: const Color(0xFFFEE2E2),
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Icon(Icons.do_not_disturb_on_rounded, color: Color(0xFFDC2626), size: 22),
          ),
          const SizedBox(width: 12),
          const Expanded(
            child: Text(
              'Skip Dose Reason',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
            ),
          ),
        ],
      ),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Why are you skipping ${widget.medicineName} at ${widget.doseTime}?',
              style: const TextStyle(fontSize: 13, color: Color(0xFF64748B)),
            ),
            const SizedBox(height: 14),
            ..._commonReasons.map((reason) {
              final isSelected = _selectedReason == reason;
              return InkWell(
                onTap: () => setState(() => _selectedReason = reason),
                borderRadius: BorderRadius.circular(8),
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 2),
                  child: Row(
                    children: [
                      Radio<String>(
                        value: reason,
                        groupValue: _selectedReason,
                        activeColor: const Color(0xFF0D9488),
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedReason = val);
                        },
                      ),
                      Expanded(
                        child: Text(
                          reason,
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
                            color: isSelected ? const Color(0xFF0F172A) : const Color(0xFF475569),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }),
            if (isOther) ...[
              const SizedBox(height: 8),
              TextField(
                controller: _customController,
                decoration: InputDecoration(
                  hintText: 'Enter specific reason...',
                  hintStyle: const TextStyle(fontSize: 13, color: Color(0xFF94A3B8)),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                ),
                maxLines: 2,
              ),
            ],
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(null),
          child: const Text('Cancel', style: TextStyle(color: Color(0xFF64748B))),
        ),
        ElevatedButton(
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFFEF4444),
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          onPressed: () {
            if (isOther && _customController.text.trim().isNotEmpty) {
              Navigator.of(context).pop(_customController.text.trim());
            } else {
              Navigator.of(context).pop(_selectedReason);
            }
          },
          child: const Text('Confirm Skip', style: TextStyle(fontWeight: FontWeight.bold)),
        ),
      ],
    );
  }
}

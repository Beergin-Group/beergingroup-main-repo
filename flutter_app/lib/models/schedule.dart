class Schedule {
  final int id;
  final int medicineId;
  final String medicineName;
  final String dosage;
  final String doseTime; // '08:00 AM'
  final List<String> days;
  final String status; // 'pending', 'taken', 'skipped'

  const Schedule({
    required this.id,
    required this.medicineId,
    required this.medicineName,
    required this.dosage,
    required this.doseTime,
    this.days = const ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    this.status = 'pending',
  });

  factory Schedule.fromJson(Map<String, dynamic> json) {
    String time = '08:00 AM';
    if (json['dose_time'] != null && json['dose_time'].toString().isNotEmpty) {
      time = json['dose_time'].toString();
    } else if (json['dose_times'] is List && (json['dose_times'] as List).isNotEmpty) {
      time = (json['dose_times'] as List).first.toString();
    }

    return Schedule(
      id: json['id'] as int? ?? 0,
      medicineId: json['medicine_id'] as int? ?? (json['medicineId'] as int? ?? 0),
      medicineName: json['medicine_name'] as String? ?? (json['medicineName'] as String? ?? 'Medication'),
      dosage: json['dosage'] as String? ?? '',
      doseTime: time,
      days: (json['days'] as List<dynamic>?)?.map((e) => e.toString()).toList() ??
          ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      status: json['status'] as String? ?? 'pending',
    );
  }

  Map<String, dynamic> toJson({bool includeId = true}) {
    final map = <String, dynamic>{
      'medicine_id': medicineId,
      'medicine_name': medicineName,
      'dosage': dosage,
      'dose_time': doseTime,
      'days': days,
      'status': status,
    };
    if (includeId) {
      map['id'] = id;
    }
    return map;
  }

  Schedule copyWith({
    int? id,
    int? medicineId,
    String? medicineName,
    String? dosage,
    String? doseTime,
    List<String> days,
    String? status,
  }) {
    return Schedule(
      id: id ?? this.id,
      medicineId: medicineId ?? this.medicineId,
      medicineName: medicineName ?? this.medicineName,
      dosage: dosage ?? this.dosage,
      doseTime: doseTime ?? this.doseTime,
      days: days ?? this.days,
      status: status ?? this.status,
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:tchaka_app/main.dart';

void main() {
  testWidgets('TCHAKA smoke test', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(
      const ProviderScope(
        child: MyApp(),
      ),
    );

    // Verify that our welcome message is present.
    expect(find.text('Bienvenue sur TCHAKA'), findsOneWidget);
    expect(find.text('Impact'), findsOneWidget);
  });
}

import 'package:flutter/material.dart';

void main() => runApp(const ExampleApp());

class ExampleApp extends StatelessWidget {
  const ExampleApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: buildWorkshopTheme(Brightness.light),
      darkTheme: buildWorkshopTheme(Brightness.dark),
      themeMode: ThemeMode.system,
      home: const ExamplePage(),
    );
  }
}

ThemeData buildWorkshopTheme(Brightness brightness) {
  final scheme = ColorScheme.fromSeed(
    seedColor: Colors.teal,
    brightness: brightness,
  );

  final overlay = WidgetStateProperty.resolveWith<Color?>((states) {
    if (states.contains(WidgetState.disabled)) return null;
    if (states.contains(WidgetState.pressed)) {
      return scheme.primary.withValues(alpha: 0.18);
    }
    if (states.contains(WidgetState.hovered)) {
      return scheme.primary.withValues(alpha: 0.10);
    }
    if (states.contains(WidgetState.focused)) {
      return scheme.primary.withValues(alpha: 0.12);
    }
    return null;
  });

  final pressedText = WidgetStateProperty.resolveWith<TextStyle?>((states) {
    if (states.contains(WidgetState.pressed)) {
      return const TextStyle(fontWeight: FontWeight.bold);
    }
    return null;
  });

  OutlineInputBorder outline(Color color, {double width = 1}) {
    return OutlineInputBorder(
      borderSide: BorderSide(color: color, width: width),
    );
  }

  return ThemeData(
    colorScheme: scheme,
    iconTheme: IconThemeData(color: scheme.primary, size: 30),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: scheme.primaryContainer,
        foregroundColor: scheme.onPrimaryContainer,
      ).copyWith(overlayColor: overlay, textStyle: pressedText),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        side: BorderSide(color: scheme.outline),
      ).copyWith(overlayColor: overlay, textStyle: pressedText),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(foregroundColor: scheme.primary),
    ),
    inputDecorationTheme: InputDecorationThemeData(
      enabledBorder: outline(scheme.outline),
      focusedBorder: outline(scheme.primary, width: 2),
      errorBorder: outline(scheme.error),
      focusedErrorBorder: outline(scheme.error, width: 2),
      disabledBorder: outline(scheme.outlineVariant),
    ),
    textSelectionTheme: TextSelectionThemeData(
      cursorColor: scheme.primary,
      selectionColor: scheme.primary.withValues(alpha: 0.24),
      selectionHandleColor: scheme.primary,
    ),
    scaffoldBackgroundColor: scheme.surface,
    appBarTheme: AppBarThemeData(
      foregroundColor: scheme.onSurface,
      actionsIconTheme: IconThemeData(color: scheme.primary),
      backgroundColor: WidgetStateColor.resolveWith((states) {
        return states.contains(WidgetState.scrolledUnder)
            ? scheme.surfaceContainerHigh
            : scheme.surface;
      }),
      surfaceTintColor: Colors.transparent,
    ),
  );
}

class ExamplePage extends StatelessWidget {
  const ExamplePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Themes Workshop'),
        actions: [
          IconButton(
            tooltip: 'Account',
            icon: const Icon(Icons.account_circle),
            onPressed: () => showFeedback(context, 'Account selected'),
          ),
        ],
      ),
      body: const ExampleWidget(),
    );
  }
}

class ExampleWidget extends StatelessWidget {
  const ExampleWidget({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final color = theme.colorScheme;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('A shared theme', style: theme.textTheme.headlineSmall),
        const Text('Compare the buttons, then focus a field or scroll.'),
        const SizedBox(height: 16),
        IconTheme.merge(
          data: IconThemeData(color: color.tertiary, size: 36),
          child: Row(
            children: [
              const Icon(Icons.email),
              IconButton(
                tooltip: 'Language',
                onPressed: () => showFeedback(context, 'Language selected'),
                icon: const Icon(Icons.language),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            ElevatedButton(
              onPressed: () => showFeedback(context, 'Elevated selected'),
              child: const Text('Elevated'),
            ),
            OutlinedButton(
              onPressed: () => showFeedback(context, 'Outlined selected'),
              child: const Text('Outlined'),
            ),
            TextButton(
              onPressed: () => showFeedback(context, 'Text selected'),
              child: const Text('Text'),
            ),
            const ElevatedButton(onPressed: null, child: Text('Disabled')),
          ],
        ),
        const SizedBox(height: 20),
        const TextField(decoration: InputDecoration(labelText: 'Name')),
        const SizedBox(height: 14),
        const TextField(
          decoration: InputDecoration(
            labelText: 'Required field',
            errorText: 'Example error',
          ),
        ),
        const SizedBox(height: 14),
        const TextField(
          enabled: false,
          decoration: InputDecoration(labelText: 'Disabled field'),
        ),
        const SizedBox(height: 24),
        for (var index = 1; index <= 12; index++)
          ListTile(
            leading: const Icon(Icons.palette_outlined),
            title: Text('Theme sample $index'),
          ),
      ],
    );
  }
}

void showFeedback(BuildContext context, String message) {
  final messenger = ScaffoldMessenger.of(context);
  messenger.hideCurrentSnackBar();
  messenger.showSnackBar(SnackBar(content: Text(message)));
}

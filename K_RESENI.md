# K řešení: web-calculator

Kontrola 23. 12. 2026, verze `bd4267e`, 4 souborů, asi 67 řádků kódu.

Priorita: **1** opravit hned, **2** opravit brzy, **3** vylepšení.

- [ ] **[1] Kalkulačka nefunguje: chybí `script.js`**

  Kde: `index.html:41`

  Stránka načítá `script.js`, ale ten v repozitáři není. Tlačítka proto nic nedělají.

  **Oprava:** Doplnit `script.js` (obsluha `data-value` a `data-action`) bez použití `eval()`.

## Rozsah kontroly

Všechny soubory s kódem prošly automatickou kontrolou (syntaxe, uložená hesla a klíče, nebezpečná volání). Ručně jsem četl jen riziková místa, **ne každý řádek**. Další chyby proto vyloučit nelze.

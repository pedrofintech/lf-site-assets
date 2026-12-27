/*$(document).ready(function () {
  
  function formatDecimalNumberInput(input) {
    // Remove invalid characters (keep only digits, dots, and commas)
    let rawValue = input.replace(/[^0-9,\.]/g, ""); // Allow only numbers, dots, and commas

    // Normalize to use ',' as the decimal separator
    rawValue = rawValue.replace(/\./g, ",");

    // Split into integer and decimal parts
    const parts = rawValue.split(",");
    let integerPart = parts[0].replace(/\D/g, ""); // Keep only digits in the integer part
    const decimalPart = parts[1] ? parts[1].slice(0, 2) : ""; // Limit the decimal part to 2 digits

    // Ensure the integer part is within the maximum limit
    if (parseInt(integerPart, 10) > 100) {
      integerPart = "100"; // Cap the integer part at 100
    }

    // If the total value exceeds 100, ensure no decimal part
    if (integerPart === "100") {
      return "100"; // Return exactly 100
    }

    // Return the formatted value
    return decimalPart ? `${integerPart},${decimalPart}` : integerPart;
  }

 
  function formatPositiveIntegerInput(input) {
    return input.replace(/\D/g, ""); // Remove all non-digit characters
  }

 
  function formatCurrencyInput(input) {
    const rawValue = input.replace(/\D/g, ""); // Remove all non-digit characters
    return rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // Add thousands separators
  }

  // Event bindings for decimal-number inputs
  $("[data-format='decimal-number']").on("input", function () {
    const currentValue = $(this).val(); // Get the current value of the input
    const formattedValue = formatDecimalNumberInput(currentValue); // Format and validate the value
    $(this).val(formattedValue); // Update the input value with the formatted result
  });

  // Event bindings for positive-integer-number inputs
  $("[data-format='positive-integer-number']").on("input", function () {
    const currentValue = $(this).val(); // Get the current value of the input
    const formattedValue = formatPositiveIntegerInput(currentValue); // Format the value
    $(this).val(formattedValue); // Update the input value with the formatted result
  });

  // Event bindings for currency inputs
  $("[data-format='currency']").on("input", function () {
    const currentValue = $(this).val(); // Get the current value of the input
    const formattedValue = formatCurrencyInput(currentValue); // Format the value
    $(this).val(formattedValue); // Update the input value with the formatted result
  });

  // Keypress restrictions for decimal-number inputs
  $("[data-format='decimal-number']").on("keypress", function (e) {
    const char = String.fromCharCode(e.which);

    // Allow only digits, commas, and dots
    if (!/[0-9,\.]/.test(char)) {
      e.preventDefault();
    }

    // If the user presses '.', treat it as ','
    if (char === "." || char === ",") {
      e.preventDefault();
      const currentValue = $(this).val();
      if (!currentValue.includes(",")) {
        $(this).val(currentValue + ",");
      }
    }
  });

  // Keypress restrictions for positive-integer-number inputs
  $("[data-format='positive-integer-number']").on("keypress", function (e) {
    const char = String.fromCharCode(e.which);

    // Allow only digits
    if (!/[0-9]/.test(char)) {
      e.preventDefault();
    }
  });

  // Keypress restrictions for currency inputs
  $("[data-format='currency']").on("keypress", function (e) {
    const char = String.fromCharCode(e.which);

    // Allow only digits
    if (!/[0-9]/.test(char)) {
      e.preventDefault();
    }
  });

  // Handle focus and blur for all inputs
  $(
    "[data-format='decimal-number'], [data-format='positive-integer-number'], [data-format='currency']"
  ).on("focus", function () {
    if ($(this).val() === "") {
      $(this).val($(this).attr("placeholder")); // Set placeholder as value
    }
    $(this).attr("placeholder", ""); // Clear placeholder
  });

  $(
    "[data-format='decimal-number'], [data-format='positive-integer-number'], [data-format='currency']"
  ).on("blur", function () {
    if ($(this).val() === "") {
      $(this).attr("placeholder", $(this).val()); // Keep current value as placeholder
    }
  });
});
*/

$(document).ready(function () {
  /**
   * Reads max-value as a number. Accepts decimals ("2,5" or "2.5") and thousands ("250.000").
   */
  function parseMaxValue(text) {
    let value = (text || "").trim();
    if (value.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(value)) {
      value = value.replace(/\./g, "").replace(",", ".");
    }
    const number = parseFloat(value);
    return isNaN(number) ? null : number;
  }

  /**
   * Shared formatting: up to 2 decimals, max value (decimals included) and optional thousands separator.
   * A trailing comma is kept while the person is typing; blur removes it.
   */
  function formatNumber(text, maxValue, withThousands) {
    const comma = text.indexOf(",");
    let integerPart = (comma === -1 ? text : text.slice(0, comma))
      .replace(/\D/g, "")
      .replace(/^0+(?=\d)/, "");
    let decimalPart =
      comma === -1 ? null : text.slice(comma + 1).replace(/\D/g, "").slice(0, 2);

    if (integerPart === "") {
      if (decimalPart === null) return "";
      integerPart = "0";
    }

    if (
      maxValue !== null &&
      parseFloat(`${integerPart}.${decimalPart || 0}`) > maxValue
    ) {
      [integerPart, decimalPart = null] = maxValue.toString().split(".");
    }

    if (withThousands) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    return decimalPart === null ? integerPart : `${integerPart},${decimalPart}`;
  }

  /**
   * Format decimal-number input (rates): dot and comma are both the decimal separator
   */
  function formatDecimalNumberInput(input, maxValue) {
    const text = input.includes(",")
      ? input.replace(/\./g, "")
      : input.replace(".", ",");
    return formatNumber(text, maxValue, false);
  }

  /**
   * Format positive-integer input: anything after a decimal separator is ignored (30,5 -> 30)
   */
  function formatPositiveIntegerInput(input, maxValue) {
    const text = /^\d{1,3}(\.\d{3})+$/.test(input.trim())
      ? input.replace(/\./g, "")
      : input.replace(/[.,].*$/, "");
    return formatNumber(text, maxValue, false);
  }

  /**
   * Format amounts with thousands separators and cents (1.234,56)
   */
  function formatCurrencyInput(input, maxValue) {
    return formatNumber(input.replace(/\./g, ""), maxValue, true);
  }

  /**
   * Pasted amounts may use a dot for the cents: 1234.56 or 1,234.56 -> 1234,56
   */
  function normalizePastedAmount(text) {
    const value = text.replace(/[^\d.,]/g, "");
    return /^(\d+|\d{1,3}(,\d{3})+)\.\d{1,2}$/.test(value)
      ? value.replace(/,/g, "").replace(".", ",")
      : value;
  }

  // General function to handle input events for all formats
  function handleInput($input, formatter) {
    const maxValue = parseMaxValue($input.attr("max-value"));
    $input.on("input", function () {
      const value = $(this).val();
      const formatted = formatter(value, maxValue);
      if (formatted !== value) $(this).val(formatted);
    });
  }

  // Amounts: a typed dot starts the cents, unless 3 digits follow it (1.500 -> 1.500, 1234.5 -> 1.234,5)
  function handleAmountInput($input) {
    const maxValue = parseMaxValue($input.attr("max-value"));
    let commaFromDot = false;

    $input.on("input", function (e) {
      const inputType = (e.originalEvent && e.originalEvent.inputType) || "";
      const value = $(this).val();
      let text = value;

      if (inputType === "insertFromPaste" || inputType === "insertFromDrop") {
        text = normalizePastedAmount(value);
        commaFromDot = false;
      } else if (/^insert/.test(inputType) && /^[\d.]*\d\.$/.test(value)) {
        text = value.slice(0, -1) + ",";
        commaFromDot = true;
      } else if (commaFromDot && /,\d{3}$/.test(value)) {
        text = value.replace(",", "");
        commaFromDot = false;
      } else if (!value.includes(",")) {
        commaFromDot = false;
      }

      const formatted = formatCurrencyInput(text, maxValue);
      if (formatted !== value) $(this).val(formatted);
    });
  }

  // Bind events to respective inputs
  $("[data-format='decimal-number']").each(function () {
    handleInput($(this), formatDecimalNumberInput);
  });

  $("[data-format='positive-integer-number']").each(function () {
    handleInput($(this), formatPositiveIntegerInput);
  });

  $("[data-format='currency'], [data-format='decimal-number-with-dot']").each(
    function () {
      handleAmountInput($(this));
    }
  );

  // Keypress restrictions
  $("[data-format='positive-integer-number']").on("keypress", function (e) {
    if (!/[0-9]/.test(String.fromCharCode(e.which))) e.preventDefault();
  });

  $(
    "[data-format='decimal-number'], [data-format='currency'], [data-format='decimal-number-with-dot']"
  ).on("keypress", function (e) {
    if (!/[0-9.,]/.test(String.fromCharCode(e.which))) e.preventDefault();
  });

  // Handle focus and blur for placeholders
  $("[data-format]").on("focus", function () {
    const placeholder = $(this).attr("placeholder") || "";
    if (!/^[\d.,]+$/.test(placeholder)) return; // A text hint is not a value
    if ($(this).val() === "") $(this).val(placeholder);
    $(this).attr("placeholder", "");
  });

  $("[data-format]").on("blur", function () {
    const value = $(this).val();
    if (/,$/.test(value)) $(this).val(value.slice(0, -1));
  });
});

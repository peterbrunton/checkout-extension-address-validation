import {
  reactExtension,
  Banner,
  Text,
  useBuyerJourneyIntercept,
  useShippingAddress,
  useTranslation,
} from "@shopify/ui-extensions-react/checkout";
import { useState } from "react";

// Set the entry point for the extension
export default reactExtension("purchase.checkout.contact.render-after", () => <CharacterLimitValidator />);

function CharacterLimitValidator() {
  // Set the character limit for all fields
  const CHARACTER_LIMIT = 29;

  // Set up the app state
  const [validationError, setValidationError] = useState("");

  // Get shipping address using the proper hook
  const shippingAddress = useShippingAddress();
  const { t } = useTranslation();

  // Use the intercept to block checkout if fields exceed the character limit
  useBuyerJourneyIntercept(({ canBlockProgress }) => {
    // If we can't block progress, just allow
    if (!canBlockProgress) {
      return { behavior: "allow" };
    }

    // If shipping address isn't available yet, allow
    if (!shippingAddress) {
      return { behavior: "allow" };
    }

    // Check all relevant address fields
    const fieldsToCheck = {
      'First Name': shippingAddress.firstName,
      'Last Name': shippingAddress.lastName,
      'Address': shippingAddress.address1,
      'Apartment, suite, etc.': shippingAddress.address2,
      'City': shippingAddress.city,
      'Company': shippingAddress.company
    };

    // Find fields that exceed the character limit
    const invalidFields = [];

    for (const [fieldName, value] of Object.entries(fieldsToCheck)) {
      if (value && value.length > CHARACTER_LIMIT) {
        invalidFields.push(fieldName);
      }
    }

    // If any fields are invalid, block progress
    if (invalidFields.length > 0) {
      const fieldList = invalidFields.join(', ');
      const message = t("validation.error", {
        characterLimit: CHARACTER_LIMIT,
        fields: fieldList,
      });
      setValidationError(message);

      return {
        behavior: "block",
        reason: `Character limit exceeded in ${fieldList}`,
        errors: [
          {
            message,
          }
        ]
      };
    }

    // If all fields are valid, allow progress
    setValidationError("");
    return { behavior: "allow" };
  });

  // Render the extension
  return (
    <>
      {validationError && (
        <Banner status="critical">
          <Text>{validationError}</Text>
        </Banner>
      )}
      {!validationError && (
        <Banner status="info">
          <Text>
            {t("validation.info", { characterLimit: CHARACTER_LIMIT })}
          </Text>
        </Banner>
      )}
    </>
  );
}

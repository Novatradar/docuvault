
import pandas as pd

input_file = "/Users/admin/Desktop/confirmed_microsoft_365_emails.xlsx"
output_file = "/Users/admin/Desktop/cleaned_microsoft_365_emails.xlsx"

df = pd.read_excel(input_file)
email_column = df.columns[0]

emails = df[email_column].astype(str).str.strip().str.lower()

bad = (
    emails.str.startswith("noreply@")
    | emails.str.startswith("no-reply@")
    | emails.str.startswith("no_reply@")
    | emails.str.startswith("do-not-reply@")
    | emails.str.startswith("donotreply@")
)

cleaned = df[~bad]
cleaned = cleaned.drop_duplicates(subset=[email_column])

cleaned.to_excel(output_file, index=False)

print("Finished!")
print(output_file)


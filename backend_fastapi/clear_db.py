from db_reset import clear_application_database


def main() -> None:
    table_names = clear_application_database()
    print("Database cleared successfully.")
    print(f"Recreated {len(table_names)} tables:")
    for table_name in table_names:
        print(f"  - {table_name}")


if __name__ == "__main__":
    main()

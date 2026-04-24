from db_reset import clear_application_database
from seed import seed


def main() -> None:
    table_names = clear_application_database()
    print(f"Database cleared. Recreated {len(table_names)} tables.")
    seed()


if __name__ == "__main__":
    main()

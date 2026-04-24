from sqlalchemy.engine import Engine
from sqlalchemy.schema import MetaData


def wipe_and_recreate_schema(engine: Engine, metadata: MetaData) -> None:
    metadata.drop_all(bind=engine)
    metadata.create_all(bind=engine)


def get_metadata_table_names(metadata: MetaData) -> list[str]:
    return [table.name for table in metadata.sorted_tables]


def clear_application_database() -> list[str]:
    from db.models import Base
    from db.session import engine

    table_names = get_metadata_table_names(Base.metadata)
    wipe_and_recreate_schema(engine, Base.metadata)
    return table_names

import logging
from pathlib import Path

class RealtimeFileHandler(logging.FileHandler):
    """
    Custom FileHandler that flushes the file stream immediately on emit
    to ensure real-time logging to a file.
    """
    def emit(self, record):
        super().emit(record)
        self.flush()


def setup_logging(
    log_file: str = "logs/production.log",
    log_level: int = logging.INFO,
    console_level: int = logging.WARNING,
) -> None:
    """
    Configures application-wide logging to write to a log file in real-time.
    Console logs are minimized to WARNING and above to keep UI output clean.
    """
    log_path = Path(log_file)
    log_path.parent.mkdir(parents=True, exist_ok=True)

    # Detailed file format
    file_format = "%(asctime)s - %(name)s - %(levelname)s - [%(filename)s:%(lineno)d] - %(message)s"
    file_formatter = logging.Formatter(file_format)

    # Concise console format
    console_format = "%(asctime)s [%(levelname)s] %(message)s"
    console_formatter = logging.Formatter(console_format, datefmt="%H:%M:%S")

    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)

    # Remove existing handlers to avoid duplication
    for handler in list(root_logger.handlers):
        root_logger.removeHandler(handler)

    # Detailed file handler
    file_handler = RealtimeFileHandler(log_path, encoding="utf-8")
    file_handler.setFormatter(file_formatter)
    file_handler.setLevel(log_level)
    root_logger.addHandler(file_handler)

    # Clean, minimized console handler
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(console_formatter)
    console_handler.setLevel(console_level)
    root_logger.addHandler(console_handler)

    # Quiet noisy third-party loggers in terminal
    for noisy_logger in ["httpx", "httpcore", "urllib3", "agno", "openai", "asyncio", "uvicorn.access"]:
        logging.getLogger(noisy_logger).setLevel(logging.WARNING)

    logging.info("Logging initialized -> %s", log_path.name)

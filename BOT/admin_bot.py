import asyncio
import logging
import os
import shutil
import sqlite3
from datetime import datetime
from typing import List, Optional

from aiogram import Bot, Dispatcher, types, F
from aiogram.filters import Command
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import (
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    CallbackQuery,
    FSInputFile,
)
from aiogram.enums import ParseMode

# --- Configuration ---
TOKEN = "8662610224:AAEnH3fXZsXHnUtYgo-DzQh3UOrRNaJrIn4"
ADMIN_IDS = [1752789743, 8229778449]
DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))
SHOP_FILE_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".next", "server", "app", "shop", "page.js"))
ITEMS_JSON_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "items.json"))
BOT_DIR = os.path.dirname(__file__)

# --- Logging ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# --- Bot Initialization ---
bot = Bot(token=TOKEN)
dp = Dispatcher()

# --- States ---
class AdminStates(StatesGroup):
    main_menu = State()
    
    # Balance management
    waiting_for_steam_id_balance = State()
    waiting_for_amount_balance = State()
    
    # Item management
    waiting_for_item_name = State()
    waiting_for_item_desc = State()
    waiting_for_item_price = State()
    waiting_for_item_image = State()
    waiting_for_item_command = State()
    waiting_for_item_category = State()
    
    # File editing mode
    editing_file = State()
    editing_items_json = State()

# --- DB Helpers ---
def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def update_user_balance(steam_id: str, amount: float):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("UPDATE User SET balance = balance + ? WHERE steamId = ?", (amount, steam_id))
        conn.commit()
        return cursor.rowcount > 0
    finally:
        conn.close()

def create_item(name, desc, price, image, command, category):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        # cuid-like id generation (simplified for bot)
        item_id = f"bot_{int(datetime.now().timestamp())}"
        # Use UTC with Z suffix for Prisma compatibility
        now = datetime.utcnow().isoformat() + "Z"
        cursor.execute(
            "INSERT INTO Item (id, name, description, price, image, command, category, textStyle, fullImage, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (item_id, name, desc, price, image, command, category, "default", 0, now, now)
        )
        conn.commit()
        return True
    finally:
        conn.close()

def get_stats():
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        users_count = cursor.execute("SELECT COUNT(*) FROM User").fetchone()[0]
        items_count = cursor.execute("SELECT COUNT(*) FROM Item").fetchone()[0]
        purchases_count = cursor.execute("SELECT COUNT(*) FROM Purchase").fetchone()[0]
        return users_count, items_count, purchases_count
    finally:
        conn.close()

# --- Keyboards ---
def get_main_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(text="Управление Балансом", callback_data="manage_balance", icon_custom_emoji_id="5904462880941545555"),
            InlineKeyboardButton(text="Добавить Товар", callback_data="add_item", icon_custom_emoji_id="5884479287171485878")
        ],
        [
            InlineKeyboardButton(text="Статистика", callback_data="stats", icon_custom_emoji_id="5870921681735781843"),
            InlineKeyboardButton(text="Файл Shop", callback_data="manage_file", icon_custom_emoji_id="5870528606328852614")
        ]
    ])

def get_back_keyboard(callback_data="main_menu", color="blue"):
    emoji_id = "5877629862306385808" # Back arrow
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="Назад", callback_data=callback_data, icon_custom_emoji_id=emoji_id)]
    ])

def get_cancel_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="Отмена", callback_data="main_menu", icon_custom_emoji_id="5289799584246177141")]
    ])

def get_file_keyboard(is_editing_page=False, is_editing_items=False):
    buttons = []
    
    # page.js management
    buttons.append([InlineKeyboardButton(text="[PAGE.JS] Получить", callback_data="get_page_file", icon_custom_emoji_id="6039802767931871481")])
    if not is_editing_page:
        buttons.append([InlineKeyboardButton(text="[PAGE.JS] Изменить", callback_data="start_edit_page", icon_custom_emoji_id="5870676941614354370")])
    else:
        buttons.append([InlineKeyboardButton(text="[PAGE.JS] Закончить", callback_data="stop_edit_page", icon_custom_emoji_id="5289867869931214644")])
    
    # items.json management
    buttons.append([InlineKeyboardButton(text="[ITEMS.JSON] Получить", callback_data="get_items_json", icon_custom_emoji_id="6039802767931871481")])
    if not is_editing_items:
        buttons.append([InlineKeyboardButton(text="[ITEMS.JSON] Изменить", callback_data="start_edit_items", icon_custom_emoji_id="5870676941614354370")])
    else:
        buttons.append([InlineKeyboardButton(text="[ITEMS.JSON] Закончить", callback_data="stop_edit_items", icon_custom_emoji_id="5289867869931214644")])
    
    buttons.append([InlineKeyboardButton(text="Назад", callback_data="main_menu", icon_custom_emoji_id="5877629862306385808")])
    return InlineKeyboardMarkup(inline_keyboard=buttons)

# --- Handlers ---

@dp.message(Command("start"))
async def start_cmd(message: types.Message):
    if message.from_user.id not in ADMIN_IDS:
        return
    
    await message.answer(
        f'<b><tg-emoji emoji-id="5873147866364514353">🏘</tg-emoji> Добро пожаловать в Админ-Панель RevenantRust!</b>\n\n'
        f'Здесь вы можете управлять балансом игроков, товарами и конфигурацией магазина.',
        parse_mode=ParseMode.HTML,
        reply_markup=get_main_keyboard()
    )

@dp.callback_query(F.data == "main_menu")
async def main_menu_callback(callback: CallbackQuery, state: FSMContext):
    await state.clear()
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5873147866364514353">🏘</tg-emoji> Главное меню администрирования</b>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_main_keyboard()
    )

@dp.callback_query(F.data == "stats")
async def stats_callback(callback: CallbackQuery):
    u, i, p = get_stats()
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5870921681735781843">📊</tg-emoji> Статистика проекта:</b>\n\n'
        f'<tg-emoji emoji-id="5870772616305839506">👥</tg-emoji> Игроков в базе: <code>{u}</code>\n'
        f'<tg-emoji emoji-id="5884479287171485878">📦</tg-emoji> Товаров в магазине: <code>{i}</code>\n'
        f'<tg-emoji emoji-id="5904462880941545555">🪙</tg-emoji> Всего покупок: <code>{p}</code>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_back_keyboard()
    )

# --- Balance Management ---
@dp.callback_query(F.data == "manage_balance")
async def manage_balance_callback(callback: CallbackQuery, state: FSMContext):
    await state.set_state(AdminStates.waiting_for_steam_id_balance)
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5891207662678317861">👤</tg-emoji> Введите Steam ID игрока:</b>\n'
        f'Например: <code>7656119841653079</code>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_cancel_keyboard()
    )

@dp.message(AdminStates.waiting_for_steam_id_balance)
async def process_steam_id_balance(message: types.Message, state: FSMContext):
    await state.update_data(steam_id=message.text)
    await state.set_state(AdminStates.waiting_for_amount_balance)
    await message.answer(
        f'<b><tg-emoji emoji-id="5904462880941545555">🪙</tg-emoji> Введите сумму для изменения:</b>\n'
        f'<i>Положительное число для выдачи, отрицательное для списания.</i>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_cancel_keyboard()
    )

@dp.message(AdminStates.waiting_for_amount_balance)
async def process_amount_balance(message: types.Message, state: FSMContext):
    try:
        amount = float(message.text)
        data = await state.get_data()
        steam_id = data['steam_id']
        
        success = update_user_balance(steam_id, amount)
        if success:
            action = "выдан" if amount > 0 else "списан"
            await message.answer(
                f'<b><tg-emoji emoji-id="5870633910337015697">✅</tg-emoji> Успешно!</b>\n'
                f'Баланс игрока <code>{steam_id}</code> {action} на <code>{abs(amount)}</code> ₽',
                parse_mode=ParseMode.HTML,
                reply_markup=get_back_keyboard()
            )
        else:
            await message.answer(
                f'<b><tg-emoji emoji-id="5870657884844462243">❌</tg-emoji> Ошибка!</b>\n'
                f'Игрок с ID <code>{steam_id}</code> не найден в базе.',
                parse_mode=ParseMode.HTML,
                reply_markup=get_back_keyboard()
            )
        await state.clear()
    except ValueError:
        await message.answer("Пожалуйста, введите корректное число.")

# --- Item Management ---
@dp.callback_query(F.data == "add_item")
async def add_item_callback(callback: CallbackQuery, state: FSMContext):
    await state.set_state(AdminStates.waiting_for_item_name)
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5771851822897566479">🔡</tg-emoji> Введите название нового товара:</b>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_cancel_keyboard()
    )

@dp.message(AdminStates.waiting_for_item_name)
async def process_item_name(message: types.Message, state: FSMContext):
    await state.update_data(name=message.text)
    await state.set_state(AdminStates.waiting_for_item_desc)
    await message.answer(f'<b><tg-emoji emoji-id="5870753782874246579">✍</tg-emoji> Введите описание товара:</b>', parse_mode=ParseMode.HTML, reply_markup=get_cancel_keyboard())

@dp.message(AdminStates.waiting_for_item_desc)
async def process_item_desc(message: types.Message, state: FSMContext):
    await state.update_data(desc=message.text)
    await state.set_state(AdminStates.waiting_for_item_price)
    await message.answer(f'<b><tg-emoji emoji-id="5904462880941545555">🪙</tg-emoji> Введите цену (только число):</b>', parse_mode=ParseMode.HTML, reply_markup=get_cancel_keyboard())

@dp.message(AdminStates.waiting_for_item_price)
async def process_item_price(message: types.Message, state: FSMContext):
    try:
        price = float(message.text)
        await state.update_data(price=price)
        await state.set_state(AdminStates.waiting_for_item_image)
        await message.answer(f'<b><tg-emoji emoji-id="6035128606563241721">🖼</tg-emoji> Введите ссылку на изображение:</b>', parse_mode=ParseMode.HTML, reply_markup=get_cancel_keyboard())
    except ValueError:
        await message.answer("Введите число.")

@dp.message(AdminStates.waiting_for_item_image)
async def process_item_image(message: types.Message, state: FSMContext):
    await state.update_data(image=message.text)
    await state.set_state(AdminStates.waiting_for_item_command)
    await message.answer(
        f'<b><tg-emoji emoji-id="5940433880585605708">🔨</tg-emoji> Введите RCON команду:</b>\n'
        f'Используйте <code>{{{{steamid}}}}</code> для подстановки ID.',
        parse_mode=ParseMode.HTML,
        reply_markup=get_cancel_keyboard()
    )

@dp.message(AdminStates.waiting_for_item_command)
async def process_item_command(message: types.Message, state: FSMContext):
    await state.update_data(command=message.text)
    await state.set_state(AdminStates.waiting_for_item_category)
    await message.answer(f'<b><tg-emoji emoji-id="5886285355279193209">🏷</tg-emoji> Введите категорию (напр. Оружие, Ресурсы):</b>', parse_mode=ParseMode.HTML, reply_markup=get_cancel_keyboard())

@dp.message(AdminStates.waiting_for_item_category)
async def process_item_category(message: types.Message, state: FSMContext):
    category = message.text
    data = await state.get_data()
    
    create_item(data['name'], data['desc'], data['price'], data['image'], data['command'], category)
    
    await message.answer(
        f'<b><tg-emoji emoji-id="5870633910337015697">✅</tg-emoji> Товар успешно создан!</b>\n\n'
        f'📦 <b>{data["name"]}</b>\n'
        f'💰 Цена: <code>{data["price"]}</code> ₽',
        parse_mode=ParseMode.HTML,
        reply_markup=get_back_keyboard()
    )
    await state.clear()

# --- File Management ---
@dp.callback_query(F.data == "manage_file")
async def manage_file_callback(callback: CallbackQuery):
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5870528606328852614">📁</tg-emoji> Управление файлами конфигурации</b>\n\n'
        f'Здесь вы можете управлять файлом <code>page.js</code> (серверная часть) и <code>items.json</code> (управление всеми товарами разом).',
        parse_mode=ParseMode.HTML,
        reply_markup=get_file_keyboard()
    )

@dp.callback_query(F.data == "get_page_file")
async def get_page_file_callback(callback: CallbackQuery):
    if not os.path.exists(SHOP_FILE_PATH):
        await callback.answer("Файл page.js не найден!", show_alert=True)
        return
    
    file = FSInputFile(SHOP_FILE_PATH, filename="page.js")
    await bot.send_document(callback.from_user.id, file, caption="Текущий файл page.js")
    await callback.answer()

@dp.callback_query(F.data == "get_items_json")
async def get_items_json_callback(callback: CallbackQuery):
    # Run export script before sending
    os.system(f"python {os.path.join(BOT_DIR, 'sync_items.py')}")
    
    if not os.path.exists(ITEMS_JSON_PATH):
        await callback.answer("Файл items.json не найден!", show_alert=True)
        return
    
    file = FSInputFile(ITEMS_JSON_PATH, filename="items.json")
    await bot.send_document(callback.from_user.id, file, caption="Текущий список товаров (items.json)")
    await callback.answer()

@dp.callback_query(F.data == "start_edit_page")
async def start_edit_page_callback(callback: CallbackQuery, state: FSMContext):
    await state.set_state(AdminStates.editing_file)
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5870676941614354370">🖋</tg-emoji> Режим редактирования page.js активирован!</b>\n\n'
        f'Пришлите обновленный файл <code>page.js</code> документом.',
        parse_mode=ParseMode.HTML,
        reply_markup=get_file_keyboard(is_editing_page=True)
    )

@dp.callback_query(F.data == "start_edit_items")
async def start_edit_items_callback(callback: CallbackQuery, state: FSMContext):
    await state.set_state(AdminStates.editing_items_json)
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5870676941614354370">🖋</tg-emoji> Режим редактирования items.json активирован!</b>\n\n'
        f'Пришлите обновленный файл <code>items.json</code> документом.',
        parse_mode=ParseMode.HTML,
        reply_markup=get_file_keyboard(is_editing_items=True)
    )

@dp.message(AdminStates.editing_file, F.document)
async def process_page_file_upload(message: types.Message, state: FSMContext):
    # Backup current file
    backup_path = SHOP_FILE_PATH + ".bak"
    shutil.copy2(SHOP_FILE_PATH, backup_path)
    
    file_id = message.document.file_id
    file = await bot.get_file(file_id)
    await bot.download_file(file.file_path, SHOP_FILE_PATH)
    
    await message.answer(
        f'<b><tg-emoji emoji-id="5870633910337015697">✅</tg-emoji> Файл page.js успешно загружен и применен!</b>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_file_keyboard(is_editing_page=True)
    )

@dp.message(AdminStates.editing_items_json, F.document)
async def process_items_json_upload(message: types.Message, state: FSMContext):
    file_id = message.document.file_id
    file = await bot.get_file(file_id)
    await bot.download_file(file.file_path, ITEMS_JSON_PATH)
    
    # Run import script to sync with DB
    os.system(f"python {os.path.join(BOT_DIR, 'sync_items.py')} import")
    
    await message.answer(
        f'<b><tg-emoji emoji-id="5870633910337015697">✅</tg-emoji> Товары из items.json успешно импортированы в базу данных!</b>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_file_keyboard(is_editing_items=True)
    )

@dp.callback_query(F.data == "stop_edit_page")
@dp.callback_query(F.data == "stop_edit_items")
async def stop_edit_callback(callback: CallbackQuery, state: FSMContext):
    await state.clear()
    await callback.message.edit_text(
        f'<b><tg-emoji emoji-id="5289867869931214644">✅</tg-emoji> Режим редактирования завершен.</b>',
        parse_mode=ParseMode.HTML,
        reply_markup=get_main_keyboard()
    )

async def main():
    logger.info("Bot started")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())

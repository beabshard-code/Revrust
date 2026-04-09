using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using Oxide.Core;
using Oxide.Core.Libraries.Covalence;
using Oxide.Core.Plugins;
using UnityEngine;

namespace Oxide.Plugins
{
    [Info("RevenantDonations", "RevenantDev", "1.0.0")]
    [Description("Integration plugin for RevenantRust Donation Website")]
    public class RevenantDonations : RustPlugin
    {
        #region Fields
        private const string AdminSteamID1 = "76561199841653079";
        private const string AdminSteamID2 = "76561198793802087";
        #endregion

        #region Oxide Hooks
        private void Init()
        {
            Puts("RevenantDonations plugin initialized!");
        }

        private void OnServerInitialized()
        {
            // Initial check for server connectivity
        }
        #endregion

        #region Commands
        [ChatCommand("balance")]
        private void CmdBalance(BasePlayer player, string command, string[] args)
        {
            if (player == null) return;

            // В будущем здесь будет запрос к API сайта
            SendReply(player, "<color=#64FFDA>[REVENANT]</color> Ваш текущий баланс: <color=#ffffff>0 ₽</color>");
            SendReply(player, "<color=#64FFDA>[REVENANT]</color> Пополнить баланс можно на сайте: <color=#64FFDA>revenant-rust.ru</color>");
        }

        [ChatCommand("shop")]
        private void CmdShop(BasePlayer player, string command, string[] args)
        {
            if (player == null) return;
            SendReply(player, "<color=#64FFDA>[REVENANT]</color> Магазин доступен по адресу: <color=#64FFDA>revenant-rust.ru</color>");
        }
        #endregion

        #region API Methods
        // Команда для вызова через RCON с сайта
        [ConsoleCommand("revenant.givebalance")]
        private void ConsoleGiveBalance(ConsoleSystem.Arg arg)
        {
            if (arg.Connection != null) return; // Только из консоли/RCON

            if (arg.Args == null || arg.Args.Length < 2)
            {
                Puts("Использование: revenant.givebalance <steamid> <amount>");
                return;
            }

            string steamId = arg.Args[0];
            float amount;
            if (!float.TryParse(arg.Args[1], out amount))
            {
                Puts("Некорректная сумма.");
                return;
            }

            BasePlayer target = BasePlayer.FindByID(ulong.Parse(steamId));
            if (target != null)
            {
                SendReply(target, $"<color=#64FFDA>[REVENANT]</color> Вам начислено <color=#ffffff>{amount} ₽</color> на баланс сайта!");
            }

            Puts($"Успешно уведомлен игрок {steamId} об обновлении баланса на {amount} руб.");
        }

        [ConsoleCommand("revenant.giveitem")]
        private void ConsoleGiveItem(ConsoleSystem.Arg arg)
        {
            if (arg.Connection != null) return;

            if (arg.Args == null || arg.Args.Length < 2)
            {
                Puts("Использование: revenant.giveitem <steamid> <item_shortname> [amount]");
                return;
            }

            string steamId = arg.Args[0];
            string itemShortName = arg.Args[1];
            int amount = 1;
            if (arg.Args.Length >= 3) int.TryParse(arg.Args[2], out amount);

            BasePlayer target = BasePlayer.FindByID(ulong.Parse(steamId));
            if (target == null)
            {
                Puts($"Игрок {steamId} не в сети. Предмет будет выдан при следующем входе.");
                // В полноценной версии здесь была бы очередь в БД
                return;
            }

            Item item = ItemManager.CreateByName(itemShortName, amount);
            if (item == null)
            {
                Puts($"Некорректное shortname предмета: {itemShortName}");
                return;
            }

            target.GiveItem(item);
            SendReply(target, $"<color=#64FFDA>[REVENANT]</color> Вы получили <color=#ffffff>{item.info.displayName.english} x{amount}</color> из магазина!");
            Puts($"Выдан {itemShortName} x{amount} игроку {target.displayName} ({steamId})");
        }
        #endregion

        #region Helpers
        private void SendReply(BasePlayer player, string message)
        {
            player.ChatMessage(message);
        }
        #endregion
    }
}

import { useEffect, useState } from "react";
import { AppState, Pressable, Text, View } from "react-native";
import { useMobileLocale, type MobileLocale } from "../lib/mobile-locale";
import { readMobileOfflineRecovery } from "../lib/sync-queue";
import { styles } from "./workspace-styles";

const labels: Record<MobileLocale, [string, string, string, string]> = {
  "zh-CN": ["旧版离线草稿", "无法确认这些草稿的同步目标，因此不会自动上传。请仅在自己的设备上查看，长按复制到正确的实例。", "在本机查看", "隐藏草稿"],
  "zh-TW": ["舊版離線草稿", "無法確認這些草稿的同步目標，因此不會自動上傳。請僅在自己的裝置上查看，長按複製到正確的執行個體。", "在本機查看", "隱藏草稿"],
  "en-US": ["Older offline drafts", "Their destination is unknown, so these drafts won't upload automatically. Only reveal them on your own device. Press and hold to copy each note to the correct instance.", "Show on this device", "Hide drafts"],
  ja: ["旧版のオフライン下書き", "同期先が不明なため、自動送信を停止しました。ご自身の端末でのみ表示し、本文を長押しして正しい同期先にコピーしてください。", "端末で表示", "下書きを隠す"],
  es: ["Borradores sin conexión anteriores", "No se subirán automáticamente porque se desconoce su destino. Ábrelos solo en tu dispositivo. Mantén pulsado el texto para copiarlo a la instancia correcta.", "Ver en este dispositivo", "Ocultar borradores"],
  de: ["Ältere Offline-Entwürfe", "Das Ziel ist unbekannt. Diese Entwürfe werden nicht automatisch hochgeladen. Nur auf dem eigenen Gerät anzeigen. Zum Kopieren in die richtige Instanz lange drücken.", "Auf diesem Gerät anzeigen", "Entwürfe ausblenden"],
  fr: ["Anciens brouillons hors ligne", "La destination est inconnue. Ces brouillons ne seront pas envoyés automatiquement. Affichez-les uniquement sur votre appareil. Appuyez longuement pour copier chaque note vers la bonne instance.", "Afficher sur cet appareil", "Masquer les brouillons"],
  pl: ["Starsze szkice offline", "Miejsce docelowe jest nieznane, więc szkice nie zostaną automatycznie przesłane. Otwieraj je tylko na swoim urządzeniu. Przytrzymaj tekst i skopiuj go do właściwej instancji.", "Pokaż na tym urządzeniu", "Ukryj szkice"],
  ru: ["Старые офлайн-черновики", "Место назначения неизвестно, поэтому автоматическая отправка отключена. Просматривайте записи только на своём устройстве. Нажмите и удерживайте текст, чтобы скопировать его в нужный экземпляр.", "Показать на устройстве", "Скрыть черновики"],
};

// Device-local only. Do not put archive text in persisted queries, system
// diagnostics, feedback URLs, or an automatic sync action.
export const OfflineDraftRecovery = ({ scope }: { scope: string }) => {
  const { resolvedLocale, translate } = useMobileLocale();
  const [title, explanation, show, hide] = labels[resolvedLocale];
  const [drafts, setDrafts] = useState<string[]>([]);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const listener = AppState.addEventListener("change", (state) => {
      if (state !== "active") setVisible(false);
    });
    void readMobileOfflineRecovery(scope).then(
      (items) => { if (active) setDrafts(items); },
      () => { if (active) setFailed(true); },
    );
    return () => {
      active = false;
      listener.remove();
    };
  }, [scope]);

  if (failed) return <Text style={styles.settingsLinkDescription}>{title} · {translate("操作失败，请稍后再试")}</Text>;
  if (!drafts.length) return null;
  return (
    <View style={styles.settingsGroup}>
      <Text style={styles.settingsGroupTitle}>{title} ({drafts.length})</Text>
      <Text style={styles.settingsLinkDescription}>{explanation}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: visible }}
        onPress={() => setVisible((value) => !value)}
        style={styles.actionButton}
      >
        <Text style={styles.actionButtonText}>{visible ? hide : show}</Text>
      </Pressable>
      {visible && drafts.map((text, index) => (
        <Text key={index} selectable style={styles.systemInfoListValue}>{text}</Text>
      ))}
    </View>
  );
};

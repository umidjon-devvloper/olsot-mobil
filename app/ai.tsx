import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { Sparkles, Send, ChevronRight, ArrowLeft } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "../hooks/useTheme";
import { useML } from "../hooks/useML";
import { aiApi } from "../services/marketplaceApi";
import { WholesaleProduct, AIMessage } from "../services/types";
import { minPriceUSD } from "../utils/wholesale";
import { Spacing, FontSize, FontWeight, Radius } from "../constants/theme";
import { formatPrice } from "../utils/format";
import { getApiErrorMessage } from "../utils/apiError";

export default function AIScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { getText } = useML();
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showListener = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardVisible(true);
      scrollToBottom();
    });
    const hideListener = Keyboard.addListener("keyboardDidHide", () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const sendMessage = async (text?: string) => {
    const message = (text ?? input).trim();
    if (!message || loading) return;

    const userMessage: AIMessage = {
      role: "user",
      content: message,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    scrollToBottom();

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await aiApi.ask(message, history);

      const assistantMessage: AIMessage = {
        role: "assistant",
        content: response.message,
        recommendedProducts: response.recommendedProducts,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      scrollToBottom();
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: getApiErrorMessage(error, t, "ai.error"),
          timestamp: Date.now(),
        },
      ]);
      scrollToBottom();
    } finally {
      setLoading(false);
    }
  };

  const isEmpty = messages.length === 0;
  const suggestions = t("ai.suggestions", { returnObjects: true }) as string[];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with SafeArea */}
      <SafeAreaView edges={["top"]} style={styles.headerSafeArea}>
        <View style={[styles.header, { backgroundColor: colors.background }]}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: colors.surface }]}
            hitSlop={8}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>

          <View style={styles.headerCenter}>
            <View style={styles.iconWrapper}>
              <LinearGradient
                colors={["#6366F1", "#8B5CF6", "#EC4899"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconGradient}
              >
                <Sparkles size={18} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {t("ai.title")}
            </Text>
          </View>

          <View style={styles.backBtn} />
        </View>
      </SafeAreaView>

      {/* Main Content */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
        style={styles.keyboardView}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.messagesContent,
            isEmpty && styles.messagesContentEmpty,
            {
              paddingBottom: isKeyboardVisible
                ? Spacing.lg
                : insets.bottom + 90,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {isEmpty ? (
            // Welcome state
            <Animated.View entering={FadeIn} style={styles.welcomeContainer}>
              <View style={styles.welcomeIconWrap}>
                <LinearGradient
                  colors={["#6366F1", "#8B5CF6", "#EC4899"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.welcomeIcon}
                >
                  <Sparkles size={40} color="#FFFFFF" />
                </LinearGradient>
              </View>

              <Text style={[styles.welcomeTitle, { color: colors.text }]}>
                {t("ai.welcome")}
              </Text>
              <Text
                style={[styles.welcomeDesc, { color: colors.textSecondary }]}
              >
                {t("ai.welcomeDesc")}
              </Text>

              {/* Suggestions */}
              <View style={styles.suggestions}>
                {Array.isArray(suggestions) &&
                  suggestions.map((suggestion: string, i: number) => (
                    <Animated.View
                      key={i}
                      entering={FadeInUp.delay(200 + i * 100)}
                    >
                      <Pressable
                        onPress={() => sendMessage(suggestion)}
                        style={[
                          styles.suggestionChip,
                          {
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.suggestionText,
                            { color: colors.text },
                          ]}
                        >
                          {suggestion}
                        </Text>
                        <ChevronRight size={16} color={colors.textMuted} />
                      </Pressable>
                    </Animated.View>
                  ))}
              </View>
            </Animated.View>
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble
                  key={i}
                  message={msg}
                  colors={colors}
                  getText={getText}
                  onProductPress={(id) =>
                    router.push({ pathname: "/wholesale-product", params: { id } })
                  }
                />
              ))}

              {loading && (
                <Animated.View entering={FadeIn} style={styles.typingIndicator}>
                  <View
                    style={[
                      styles.typingBubble,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text
                      style={[
                        styles.typingText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {t("ai.typing")}
                    </Text>
                  </View>
                </Animated.View>
              )}
            </>
          )}
        </ScrollView>

        {/* Input Bar */}
        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              paddingBottom: isKeyboardVisible
                ? Spacing.md
                : Math.max(insets.bottom, Spacing.md),
            },
          ]}
        >
          <TextInput
            ref={inputRef}
            value={input}
            onChangeText={setInput}
            placeholder={t("ai.placeholder")}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={() => sendMessage()}
          />
          <Pressable
            onPress={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={[
              styles.sendBtn,
              {
                backgroundColor: input.trim()
                  ? colors.primary
                  : colors.surfaceMuted,
                opacity: loading ? 0.5 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Send
                size={20}
                color={input.trim() ? "#FFFFFF" : colors.textMuted}
              />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const MessageBubble: React.FC<{
  message: AIMessage;
  colors: any;
  getText: any;
  onProductPress: (id: string) => void;
}> = ({ message, colors, getText, onProductPress }) => {
  const isUser = message.role === "user";

  return (
    <Animated.View
      entering={FadeInUp.duration(300)}
      style={[
        styles.messageWrapper,
        isUser ? styles.userMessageWrapper : styles.assistantMessageWrapper,
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          isUser
            ? { backgroundColor: colors.primary }
            : {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            { color: isUser ? "#FFFFFF" : colors.text },
          ]}
        >
          {message.content}
        </Text>
      </View>

      {/* Recommended products */}
      {!isUser &&
        message.recommendedProducts &&
        message.recommendedProducts.length > 0 && (
          <View style={styles.recommendations}>
            {message.recommendedProducts.slice(0, 3).map((product: WholesaleProduct) => {
              const min = minPriceUSD(product);
              return (
                <Pressable
                  key={product._id}
                  onPress={() => onProductPress(product._id)}
                  style={[
                    styles.recommendCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.recommendBrand, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {[product.brand, product.note].filter(Boolean).join(" · ")}
                  </Text>
                  <Text
                    style={[styles.recommendTitle, { color: colors.text }]}
                    numberOfLines={2}
                  >
                    {product.name}
                  </Text>
                  <View style={styles.recommendPriceRow}>
                    <Text
                      style={[styles.recommendPrice, { color: colors.primary }]}
                    >
                      {min != null ? `dan $${min}` : "—"}
                    </Text>
                    <ChevronRight size={16} color={colors.primary} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSafeArea: {
    backgroundColor: "transparent",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
    justifyContent: "center",
  },
  iconWrapper: {
    borderRadius: Radius.lg,
    overflow: "hidden",
  },
  iconGradient: {
    width: 36,
    height: 36,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.4,
  },
  keyboardView: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  messagesContentEmpty: {
    flex: 1,
  },
  welcomeContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["2xl"],
  },
  welcomeIconWrap: {
    marginBottom: Spacing.xl,
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: Radius["2xl"],
    alignItems: "center",
    justifyContent: "center",
  },
  welcomeTitle: {
    fontSize: FontSize["2xl"],
    fontWeight: FontWeight.heavy,
    textAlign: "center",
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
  },
  welcomeDesc: {
    fontSize: FontSize.md,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 300,
    marginBottom: Spacing["2xl"],
  },
  suggestions: {
    width: "100%",
    gap: Spacing.sm,
  },
  suggestionChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  messageWrapper: {
    marginBottom: Spacing.md,
  },
  userMessageWrapper: {
    alignItems: "flex-end",
  },
  assistantMessageWrapper: {
    alignItems: "flex-start",
  },
  messageBubble: {
    maxWidth: "85%",
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  messageText: {
    fontSize: FontSize.md,
    lineHeight: 22,
  },
  recommendations: {
    marginTop: Spacing.sm,
    gap: Spacing.sm,
    width: "100%",
  },
  recommendCard: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 4,
  },
  recommendBrand: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  recommendTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  recommendPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  recommendPrice: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  typingIndicator: {
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  typingText: {
    fontSize: FontSize.sm,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    paddingLeft: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    minHeight: 56,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: "inherit",
    maxHeight: 100,
    paddingTop: Platform.OS === "ios" ? 8 : 4,
    paddingBottom: Platform.OS === "ios" ? 8 : 4,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
});

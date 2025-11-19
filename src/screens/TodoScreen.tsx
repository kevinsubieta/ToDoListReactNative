import React, { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { Button, CheckBox, Input, Layout, ListItem, Text } from '@ui-kitten/components';
import { useTodosStore } from '../store/todos';
import { useAuthStore } from '../store/auth';

export default function TodoScreen() {
  const { items, add, toggle, remove, startRealtime, stopRealtime } = useTodosStore();
  const { logout } = useAuthStore();
  const [title, setTitle] = useState('');

  useEffect(() => {
    startRealtime();
    return () => {
      stopRealtime();
    };
  }, [startRealtime, stopRealtime]);

  const onAdd = async () => {
    if (!title.trim()) return;
    await add(title.trim());
    setTitle('');
  };

  return (
    <Layout style={{ flex: 1 }}>
      <View style={{ padding: 16, flexDirection: 'row' }}>
        <Input
          placeholder="Nueva tarea..."
          value={title}
          onChangeText={setTitle}
          style={{ flex: 1, marginRight: 8 }}
        />
        <Button style={{ marginRight: 8 }} onPress={onAdd}>Añadir</Button>
        <Button appearance="ghost" status="basic" onPress={logout}>
          Cerrar sesión
        </Button>
      </View>

      {items.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Text appearance="hint">Aún no hay tareas. ¡Añade una!</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListItem
              title={() => (
                <Text style={{ textDecorationLine: item.completed ? 'line-through' : 'none' }}>
                  {item.title}
                </Text>
              )}
              accessoryLeft={() => (
                <CheckBox
                  checked={item.completed}
                  onChange={(next) => toggle(item.id, next)}
                />
              )}
              accessoryRight={() => (
                <Button size="tiny" status="danger" onPress={() => remove(item.id)}>
                  Eliminar
                </Button>
              )}
            />
          )}
        />
      )}
    </Layout>
  );
}
